"""Sync a prepared source tag and its deployed module package to GitHub."""

import argparse
from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
from urllib.error import HTTPError
from urllib.parse import quote, urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen
from zipfile import ZipFile


REPOSITORY = "Stewie-code/YouTube-Chinese-Subtitles"
REPO_URL = f"https://github.com/{REPOSITORY}"
API_PATH = f"/repos/{REPOSITORY}"
AUTH_ENV = {**os.environ, "GIT_TERMINAL_PROMPT": "0"}


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def git(repo, *arguments):
    return subprocess.check_output(["git", *arguments], cwd=repo, env=AUTH_ENV, timeout=90)


def download(url):
    return subprocess.check_output(["curl", "-fsSL", "--max-time", "25", url])


def verify_source(args, module, archive):
    script = re.search(rb"\bscript-path=(https://[^\s,]+)", module)
    require(script, "The module must point to its published HTTPS script.")
    script_url = script[1].decode()
    script_name = PurePosixPath(urlsplit(script_url).path).name
    with ZipFile(args.archive) as source:
        require(source.testzip() is None, "The source ZIP is damaged.")
        entries = [entry for entry in source.infolist() if not entry.is_dir()]
        names = [entry.filename for entry in entries]
        require(len(names) == len(set(names)), "The source ZIP contains duplicate paths.")
        for entry in entries:
            source_bytes = source.read(entry)
            tracked = git(args.repo, "show", f"{args.tag}:{entry.filename}")
            require(tracked == source_bytes, f"The tag and source ZIP differ at {entry.filename}.")
        modules = [name for name in names if name.endswith(".sgmodule")]
        scripts = [name for name in names if PurePosixPath(name).name == script_name]
        require(any(source.read(name) == module for name in modules), "The module and source ZIP differ.")
        require(len(scripts) == 1 and source.read(scripts[0]) == download(script_url),
                "The download site's script differs from the source ZIP.")
    require(download(urljoin(script_url, quote(args.module.name))) == module,
            "The download site's module differs from the local module.")
    require(download(urljoin(script_url, quote(args.archive.name))) == archive,
            "The download site's source ZIP differs from the local archive.")


def github(path, method="GET", payload=None, *, credential, media_type=None, missing_ok=False):
    url = path if path.startswith("https://") else "https://api.github.com" + path
    require(urlsplit(url).netloc in ("api.github.com", "uploads.github.com"), "Unexpected GitHub API host.")
    headers = {"Accept": "application/vnd.github+json", "Authorization": f"Bearer {credential}",
               "User-Agent": "YouTube-Chinese-Subtitles-release", "X-GitHub-Api-Version": "2022-11-28"}
    if payload is not None:
        headers["Content-Type"] = media_type or "application/json"
    body = json.dumps(payload).encode() if isinstance(payload, dict) else payload
    try:
        with urlopen(Request(url, data=body, headers=headers, method=method), timeout=45) as response:
            return json.load(response)
    except HTTPError as error:
        if missing_ok and error.code == 404:
            return None
        raise SystemExit(f"GitHub {method} {urlsplit(url).path} returned HTTP {error.code}.") from None


def publish_release(args, commit, assets, credential):
    release = github(f"{API_PATH}/releases/tags/{args.tag}", credential=credential, missing_ok=True)
    if release is None:
        # A draft can remain if an earlier upload ended before publication.
        releases = github(f"{API_PATH}/releases?per_page=100", credential=credential)
        release = next((item for item in releases if item["tag_name"] == args.tag), None)
    if release is None:
        release = github(f"{API_PATH}/releases", "POST", {
            "tag_name": args.tag, "target_commitish": commit, "name": args.tag,
            "body": args.notes.read_text(encoding="utf-8"), "draft": True, "prerelease": args.prerelease,
        }, credential=credential)

    upload_path = f"https://uploads.github.com{API_PATH}/releases/{release['id']}/assets"
    require(release["upload_url"].split("{", 1)[0] == upload_path, "Unexpected release upload address.")
    existing = {item["name"]: item for item in release["assets"]}
    for filename, body, content_type in assets:
        item = existing.get(filename)
        if item is None:
            require(release["draft"], f"The published release is missing {filename}.")
            item = github(upload_path + "?" + urlencode({"name": filename}), "POST", body,
                          credential=credential, media_type=content_type)
        digest = item.get("digest")
        require(item["state"] == "uploaded" and item["size"] == len(body) and
                (digest is None or digest == "sha256:" + sha256(body).hexdigest()),
                f"GitHub already has different or incomplete bytes for {filename}.")

    if release["draft"]:
        release = github(f"{API_PATH}/releases/{release['id']}", "PATCH", {
            "draft": False, "prerelease": args.prerelease, "make_latest": "false" if args.prerelease else "legacy",
        }, credential=credential)
    require(not release["draft"], "GitHub still reports a draft release.")
    require(release["prerelease"] == args.prerelease, "The release channel does not match the requested channel.")
    for filename, body, _ in assets:
        require(download(f"{REPO_URL}/releases/download/{args.tag}/{quote(filename)}") == body,
                f"The public release download differs for {filename}.")
    print(release["html_url"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tag")
    parser.add_argument("--repo", type=Path, default=Path.cwd())
    parser.add_argument("--module", type=Path, required=True)
    parser.add_argument("--archive", type=Path, required=True)
    parser.add_argument("--notes", type=Path, required=True)
    parser.add_argument("--prerelease", action="store_true", help="Publish an independent test without changing the latest stable release.")
    args = parser.parse_args()

    require(re.fullmatch(r"v\d+\.\d+\.\d+", args.tag), "Use a version tag such as v2.0.0.")
    require(git(args.repo, "remote", "get-url", "origin").decode().strip().removesuffix(".git") == REPO_URL,
            "The checkout must point to the subtitle repository on GitHub.")
    commit = git(args.repo, "rev-parse", f"refs/tags/{args.tag}^{{commit}}").decode().strip()
    require(f"/releases/tag/{args.tag}".encode() in git(args.repo, "show", "main:README.md"),
            "Add this version to the main README before syncing.")
    require(subprocess.run(["git", "merge-base", "--is-ancestor", commit, "main"], cwd=args.repo).returncode == 0,
            "The release tag must be included in main.")
    module, archive = args.module.read_bytes(), args.archive.read_bytes()
    verify_source(args, module, archive)

    authentication = subprocess.run(["git", "credential", "fill"], input="protocol=https\nhost=github.com\n\n",
                                    env=AUTH_ENV, capture_output=True, text=True, check=True, timeout=15)
    fields = dict(line.split("=", 1) for line in authentication.stdout.splitlines() if "=" in line)
    credential = fields["password"]
    user = github("/user", credential=credential)
    require(user["login"] == REPOSITORY.split("/")[0], "GitHub credentials are for a different account.")
    email = f"{user['id']}+{user['login']}@users.noreply.github.com"
    git(args.repo, "fetch", "--no-tags", "origin", "main")
    contacts = git(args.repo, "log", "--format=%ae%n%ce", "FETCH_HEAD..main").decode().splitlines()
    require(all(contact.lower() == email.lower() for contact in contacts), "New public commits must use the GitHub noreply address.")
    git(args.repo, "push", "--atomic", "origin", "refs/heads/main", f"refs/tags/{args.tag}")
    remote_commit = github(f"{API_PATH}/commits/{args.tag}", credential=credential)
    require(remote_commit["sha"] == commit, "The remote tag points to a different commit.")

    assets = [(args.module.name, module, "text/plain"), (args.archive.name, archive, "application/zip")]
    publish_release(args, commit, assets, credential)


if __name__ == "__main__":
    main()
