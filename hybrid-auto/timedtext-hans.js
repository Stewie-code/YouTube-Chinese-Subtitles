/* Includes OpenCC ver.1.1.9 TSCharacters and TSPhrases, compiled for this script.
https://github.com/BYVoid/OpenCC/tree/ver.1.1.9
Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1. Definitions.

"License" shall mean the terms and conditions for use, reproduction, and distribution as defined by Sections 1 through 9 of this document.

"Licensor" shall mean the copyright owner or entity authorized by the copyright owner that is granting the License.

"Legal Entity" shall mean the union of the acting entity and all other entities that control, are controlled by, or are under common control with that entity. For the purposes of this definition, "control" means (i) the power, direct or indirect, to cause the direction or management of such entity, whether by contract or otherwise, or (ii) ownership of fifty percent (50%) or more of the outstanding shares, or (iii) beneficial ownership of such entity.

"You" (or "Your") shall mean an individual or Legal Entity exercising permissions granted by this License.

"Source" form shall mean the preferred form for making modifications, including but not limited to software source code, documentation source, and configuration files.

"Object" form shall mean any form resulting from mechanical transformation or translation of a Source form, including but not limited to compiled object code, generated documentation, and conversions to other media types.

"Work" shall mean the work of authorship, whether in Source or Object form, made available under the License, as indicated by a copyright notice that is included in or attached to the work (an example is provided in the Appendix below).

"Derivative Works" shall mean any work, whether in Source or Object form, that is based on (or derived from) the Work and for which the editorial revisions, annotations, elaborations, or other modifications represent, as a whole, an original work of authorship. For the purposes of this License, Derivative Works shall not include works that remain separable from, or merely link (or bind by name) to the interfaces of, the Work and Derivative Works thereof.

"Contribution" shall mean any work of authorship, including the original version of the Work and any modifications or additions to that Work or Derivative Works thereof, that is intentionally submitted to Licensor for inclusion in the Work by the copyright owner or by an individual or Legal Entity authorized to submit on behalf of the copyright owner. For the purposes of this definition, "submitted" means any form of electronic, verbal, or written communication sent to the Licensor or its representatives, including but not limited to communication on electronic mailing lists, source code control systems, and issue tracking systems that are managed by, or on behalf of, the Licensor for the purpose of discussing and improving the Work, but excluding communication that is conspicuously marked or otherwise designated in writing by the copyright owner as "Not a Contribution."

"Contributor" shall mean Licensor and any individual or Legal Entity on behalf of whom a Contribution has been received by Licensor and subsequently incorporated within the Work.

2. Grant of Copyright License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license to reproduce, prepare Derivative Works of, publicly display, publicly perform, sublicense, and distribute the Work and such Derivative Works in Source or Object form.

3. Grant of Patent License. Subject to the terms and conditions of this License, each Contributor hereby grants to You a perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable (except as stated in this section) patent license to make, have made, use, offer to sell, sell, import, and otherwise transfer the Work, where such license applies only to those patent claims licensable by such Contributor that are necessarily infringed by their Contribution(s) alone or by combination of their Contribution(s) with the Work to which such Contribution(s) was submitted. If You institute patent litigation against any entity (including a cross-claim or counterclaim in a lawsuit) alleging that the Work or a Contribution incorporated within the Work constitutes direct or contributory patent infringement, then any patent licenses granted to You under this License for that Work shall terminate as of the date such litigation is filed.

4. Redistribution. You may reproduce and distribute copies of the Work or Derivative Works thereof in any medium, with or without modifications, and in Source or Object form, provided that You meet the following conditions:

   1. You must give any other recipients of the Work or Derivative Works a copy of this License; and

   2. You must cause any modified files to carry prominent notices stating that You changed the files; and

   3. You must retain, in the Source form of any Derivative Works that You distribute, all copyright, patent, trademark, and attribution notices from the Source form of the Work, excluding those notices that do not pertain to any part of the Derivative Works; and

   4. If the Work includes a "NOTICE" text file as part of its distribution, then any Derivative Works that You distribute must include a readable copy of the attribution notices contained within such NOTICE file, excluding those notices that do not pertain to any part of the Derivative Works, in at least one of the following places: within a NOTICE text file distributed as part of the Derivative Works; within the Source form or documentation, if provided along with the Derivative Works; or, within a display generated by the Derivative Works, if and wherever such third-party notices normally appear. The contents of the NOTICE file are for informational purposes only and do not modify the License. You may add Your own attribution notices within Derivative Works that You distribute, alongside or as an addendum to the NOTICE text from the Work, provided that such additional attribution notices cannot be construed as modifying the License.

You may add Your own copyright statement to Your modifications and may provide additional or different license terms and conditions for use, reproduction, or distribution of Your modifications, or for any such Derivative Works as a whole, provided Your use, reproduction, and distribution of the Work otherwise complies with the conditions stated in this License.

5. Submission of Contributions. Unless You explicitly state otherwise, any Contribution intentionally submitted for inclusion in the Work by You to the Licensor shall be under the terms and conditions of this License, without any additional terms or conditions. Notwithstanding the above, nothing herein shall supersede or modify the terms of any separate license agreement you may have executed with Licensor regarding such Contributions.

6. Trademarks. This License does not grant permission to use the trade names, trademarks, service marks, or product names of the Licensor, except as required for reasonable and customary use in describing the origin of the Work and reproducing the content of the NOTICE file.

7. Disclaimer of Warranty. Unless required by applicable law or agreed to in writing, Licensor provides the Work (and each Contributor provides its Contributions) on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including, without limitation, any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE. You are solely responsible for determining the appropriateness of using or redistributing the Work and assume any risks associated with Your exercise of permissions under this License.

8. Limitation of Liability. In no event and under no legal theory, whether in tort (including negligence), contract, or otherwise, unless required by applicable law (such as deliberate and grossly negligent acts) or agreed to in writing, shall any Contributor be liable to You for damages, including any direct, indirect, special, incidental, or consequential damages of any character arising as a result of this License or out of the use or inability to use the Work (including but not limited to damages for loss of goodwill, work stoppage, computer failure or malfunction, or any and all other commercial damages or losses), even if such Contributor has been advised of the possibility of such damages.

9. Accepting Warranty or Additional Liability. While redistributing the Work or Derivative Works thereof, You may choose to offer, and charge a fee for, acceptance of support, warranty, indemnity, or other liability obligations and/or rights consistent with this License. However, in accepting such obligations, You may act only on Your own behalf and on Your sole responsibility, not on behalf of any other Contributor, and only if You agree to indemnify, defend, and hold each Contributor harmless for any liability incurred by, or claims asserted against, such Contributor by reason of your accepting any such warranty or additional liability.

END OF TERMS AND CONDITIONS


*/
(function () {
  const simplifyCaptionText = (function createSimplifier(characters, phrases) {
  const points = Array.from(characters);
  const characterMap = new Map();
  for (let i = 0; i < points.length; i += 2) characterMap.set(points[i], points[i + 1]);

  const byFirstCharacter = new Map();
  for (const [source, target] of phrases) {
    const first = String.fromCodePoint(source.codePointAt(0));
    if (!byFirstCharacter.has(first)) byFirstCharacter.set(first, []);
    byFirstCharacter.get(first).push([source, target]);
  }
  for (const candidates of byFirstCharacter.values()) candidates.sort((a, b) => b[0].length - a[0].length);

  return function simplify(text) {
    let result = '';
    for (let index = 0; index < text.length;) {
      const character = String.fromCodePoint(text.codePointAt(index));
      const phrase = byFirstCharacter.get(character)?.find(([source]) => text.startsWith(source, index));
      if (phrase) {
        result += phrase[1];
        index += phrase[0].length;
      } else {
        result += characterMap.get(character) ?? character;
        index += character.length;
      }
    }
    return result;
  };
})("㑮𫝈㑯㑔㑳㑇㑶㐹㒓𠉂㓄𪠟㓨刾㔋𪟎㖮𪠵㗲𠵾㗿𪡛㘉𠰱㘓𪢌㘔𫬐㘚㘎㛝𫝦㜄㚯㜏㛣㜐𫝧㜗𡞋㜢𡞱㜷𡝠㞞𪨊㟺𪩇㠏㟆㠣𫵷㢗𪪑㢝𢋈㥮㤘㦎𢛯㦛𢗓㦞𪫷㨻𪮃㩋𪮋㩜㨫㩳㧐㩵擜㪎𪯋㯤𣘐㰙𣗙㵗𣳆㵾𪷍㶆𫞛㷍𤆢㷿𤈷㸇𤎺㹽𫞣㺏𤠋㺜𪺻㻶𪼋㿖𪽮㿗𤻊㿧𤽯䀉𥁢䀹𥅴䁪𥇢䁻䀥䂎𥎝䃮鿎䅐𫀨䅳𫀬䆉𫁂䉑𫁲䉙𥬀䉬𫂈䉲𥮜䉶𫁷䊭𥺅䊷䌶䊺𫄚䋃𫄜䋔𫄞䋙䌺䋚䌻䋦𫄩䋹䌿䋻䌾䋼𫄮䋿𦈓䌈𦈖䌋𦈘䌖𦈜䌝𦈟䌟𦈞䌥𦈠䌰𦈙䍤𫅅䍦䍠䍽𦍠䎙𫅭䎱䎬䓣𬜯䕤𫟕䕳𦰴䖅𫟑䗅𫊪䗿𧉞䙔𫋲䙡䙌䙱𧜭䚩𫌯䛄𫍠䛳𫍫䜀䜧䜖𫟢䝭𫎧䝻𧹕䝼䞍䞈𧹑䞋𫎪䞓𫎭䟃𫎺䟆𫎳䟐𫎱䠆𫏃䠱𨅛䡐𫟤䡩𫟥䡵𫟦䢨𨑹䤤𫟺䥄𫠀䥇䦂䥑鿏䥕𬭯䥗𫔋䥩𨱖䥯𫔆䥱䥾䦘𨸄䦛䦶䦟䦷䦯𫔵䦳𨷿䧢𨸟䪊𫖅䪏𩏼䪗𩐀䪘𩏿䪴𫖫䪾𫖬䫀𫖱䫂𫖰䫟𫖲䫴𩖗䫶𫖺䫻𫗇䫾𫠈䬓𫗊䬘𩙮䬝𩙯䬞𩙧䬧𫗟䭀𩠇䭃𩠈䭑𫗱䭔𫗰䭿𩧭䮄𫠊䮝𩧰䮞𩨁䮠𩧿䮫𩨇䮰𫘮䮳𩨏䮾𩧪䯀䯅䯤𩩈䰾鲃䱀𫚐䱁𫚏䱙𩾈䱧𫚠䱬𩾊䱰𩾋䱷䲣䱸𫠑䱽䲝䲁鳚䲅𫚜䲖𩾂䲘鳤䲰𪉂䳜𫛬䳢𫛰䳤𫛮䳧𫛺䳫𫛼䴉鹮䴋𫜅䴬𪎈䴱𫜒䴴𪎋䴽𫜔䵳𪑅䵴𫜙䶕𫜨䶲𫜳丟丢並并乾干亂乱亙亘亞亚佇伫佈布佔占併并來来侖仑侶侣侷局俁俣係系俓𠇹俔伣俠侠俥伡俬私倀伥倆俩倈俫倉仓個个們们倖幸倫伦倲㑈偉伟偑㐽側侧偵侦偽伪傌㐷傑杰傖伧傘伞備备傢家傭佣傯偬傳传傴伛債债傷伤傾倾僂偻僅仅僉佥僑侨僕仆僞伪僤𫢸僥侥僨偾僱雇價价儀仪儁俊儂侬億亿儈侩儉俭儎傤儐傧儔俦儕侪儘尽償偿儣𠆲優优儭𠋆儲储儷俪儸㑩儺傩儻傥儼俨兇凶兌兑兒儿兗兖內内兩两冊册冑胄冪幂凈净凍冻凙𪞝凜凛凱凯別别刪删剄刭則则剋克剎刹剗刬剛刚剝剥剮剐剴剀創创剷铲剾𠛅劃划劇剧劉刘劊刽劌刿劍剑劏㓥劑剂劚㔉勁劲勑𠡠動动務务勛勋勝胜勞劳勢势勣𪟝勩勚勱劢勳勋勵励勸劝勻匀匭匦匯汇匱匮區区協协卹恤卻却卽即厙厍厠厕厤历厭厌厲厉厴厣參参叄叁叢丛吒咤吳吴吶呐呂吕咼呙員员哯𠯟唄呗唓𪠳唸念問问啓启啞哑啟启啢唡喎㖞喚唤喪丧喫吃喬乔單单喲哟嗆呛嗇啬嗊唝嗎吗嗚呜嗩唢嗰𠮶嗶哔嗹𪡏嘆叹嘍喽嘓啯嘔呕嘖啧嘗尝嘜唛嘩哗嘪𪡃嘮唠嘯啸嘰叽嘳𪡞嘵哓嘸呒嘺𪡀嘽啴噁恶噅𠯠噓嘘噚㖊噝咝噞𪡋噠哒噥哝噦哕噯嗳噲哙噴喷噸吨噹当嚀咛嚇吓嚌哜嚐尝嚕噜嚙啮嚛𪠸嚥咽嚦呖嚧𠰷嚨咙嚮向嚲亸嚳喾嚴严嚶嘤嚽𪢕囀啭囁嗫囂嚣囃𠱞囅冁囈呓囉啰囌苏囑嘱囒𪢠囪囱圇囵國国圍围園园圓圆圖图團团圞𪢮垻坝埡垭埨𫭢埬𪣆埰采執执堅坚堊垩堖垴堚𪣒堝埚堯尧報报場场塊块塋茔塏垲塒埘塗涂塚冢塢坞塤埙塵尘塸𫭟塹堑塿𪣻墊垫墜坠墠𫮃墮堕墰坛墲𪢸墳坟墶垯墻墙墾垦壇坛壈𡒄壋垱壎埙壓压壗𡋤壘垒壙圹壚垆壜坛壞坏壟垄壠垅壢坜壣𪤚壩坝壪塆壯壮壺壶壼壸壽寿夠够夢梦夥伙夾夹奐奂奧奥奩奁奪夺奬奖奮奋奼姹妝妆姍姗姦奸娙𫰛娛娱婁娄婡𫝫婦妇婭娅媈𫝨媧娲媯妫媰㛀媼媪媽妈嫋袅嫗妪嫵妩嫺娴嫻娴嫿婳嬀妫嬃媭嬇𫝬嬈娆嬋婵嬌娇嬙嫱嬡嫒嬣𪥰嬤嬷嬦𫝩嬪嫔嬰婴嬸婶嬻𪥿孃娘孄𫝮孆𫝭孇𪥫孋㛤孌娈孎𡠟孫孙學学孻𡥧孾𪧀孿孪宮宫寀采寠𪧘寢寝實实寧宁審审寫写寬宽寵宠寶宝將将專专尋寻對对導导尷尴屆届屍尸屓屃屜屉屢屡層层屨屦屩𪨗屬属岡冈峯峰峴岘島岛峽峡崍崃崑昆崗岗崙仑崢峥崬岽嵐岚嵗岁嵼𡶴嵽𫶇嵾㟥嶁嵝嶄崭嶇岖嶈𡺃嶔嵚嶗崂嶘𡺄嶠峤嶢峣嶧峄嶨峃嶮崄嶸嵘嶹𫝵嶺岭嶼屿嶽岳巊𪩎巋岿巒峦巔巅巖岩巗𪨷巘𪩘巰巯巹卺帥帅師师帳帐帶带幀帧幃帏幓㡎幗帼幘帻幝𪩷幟帜幣币幩𪩸幫帮幬帱幹干幾几庫库廁厕廂厢廄厩廈厦廎庼廕荫廚厨廝厮廞𫷷廟庙廠厂廡庑廢废廣广廧𪪞廩廪廬庐廳厅弒弑弔吊弳弪張张強强彃𪪼彄𫸩彆别彈弹彌弥彎弯彔录彙汇彠彟彥彦彫雕彲彨彷彷彿佛後后徑径從从徠徕復复徵征徹彻徿𪫌恆恒恥耻悅悦悞悮悵怅悶闷悽凄惡恶惱恼惲恽惻恻愛爱愜惬愨悫愴怆愷恺愻𢙏愾忾慄栗態态慍愠慘惨慚惭慟恸慣惯慤悫慪怄慫怂慮虑慳悭慶庆慺㥪慼戚慾欲憂忧憊惫憐怜憑凭憒愦憖慭憚惮憢𢙒憤愤憫悯憮怃憲宪憶忆憸𪫺憹𢙐懀𢙓懇恳應应懌怿懍懔懎𢠁懞蒙懟怼懣懑懤㤽懨恹懲惩懶懒懷怀懸悬懺忏懼惧懾慑戀恋戇戆戔戋戧戗戩戬戰战戱戯戲戏戶户拋抛挩捝挱挲挾挟捨舍捫扪捱挨捲卷掃扫掄抡掆㧏掗挜掙挣掚𪭵掛挂採采揀拣揚扬換换揮挥揯搄損损搖摇搗捣搵揾搶抢摋𢫬摐𪭢摑掴摜掼摟搂摯挚摳抠摶抟摺折摻掺撈捞撊𪭾撏挦撐撑撓挠撝㧑撟挢撣掸撥拨撧𪮖撫抚撲扑撳揿撻挞撾挝撿捡擁拥擄掳擇择擊击擋挡擓㧟擔担據据擟𪭧擠挤擣捣擫𢬍擬拟擯摈擰拧擱搁擲掷擴扩擷撷擺摆擻擞擼撸擽㧰擾扰攄摅攆撵攋𪮶攏拢攔拦攖撄攙搀攛撺攜携攝摄攢攒攣挛攤摊攪搅攬揽敎教敓敚敗败敘叙敵敌數数斂敛斃毙斅𢽾斆敩斕斓斬斩斷断斸𣃁於于旂旗旣既昇升時时晉晋晛𬀪晝昼暈晕暉晖暐𬀩暘旸暢畅暫暂曄晔曆历曇昙曉晓曊𪰶曏向曖暧曠旷曥𣆐曨昽曬晒書书會会朥𦛨朧胧朮术東东枴拐柵栅柺拐査查桱𣐕桿杆梔栀梖𪱷梘枧梜𬂩條条梟枭梲棁棄弃棊棋棖枨棗枣棟栋棡㭎棧栈棲栖棶梾椏桠椲㭏楇𣒌楊杨楓枫楨桢業业極极榘矩榦干榪杩榮荣榲榅榿桤構构槍枪槓杠槤梿槧椠槨椁槫𣏢槮椮槳桨槶椢槼椝樁桩樂乐樅枞樑梁樓楼標标樞枢樠𣗊樢㭤樣样樤𣔌樧榝樫㭴樳桪樸朴樹树樺桦樿椫橈桡橋桥機机橢椭橫横橯𣓿檁檩檉柽檔档檜桧檟槚檢检檣樯檭𣘴檮梼檯台檳槟檵𪲛檸柠檻槛櫃柜櫅𪲎櫍𬃊櫓橹櫚榈櫛栉櫝椟櫞橼櫟栎櫠𪲮櫥橱櫧槠櫨栌櫪枥櫫橥櫬榇櫱蘖櫳栊櫸榉櫻樱欄栏欅榉欇𪳍權权欍𣐤欏椤欐𪲔欑𪴙欒栾欓𣗋欖榄欘𣚚欞棂欽钦歎叹歐欧歟欤歡欢歲岁歷历歸归歿殁殘残殞殒殢𣨼殤殇殨㱮殫殚殭僵殮殓殯殡殰㱩殲歼殺杀殻壳殼壳毀毁毆殴毊𪵑毿毵氂牦氈毡氌氇氣气氫氢氬氩氭𣱝氳氲氾泛汎泛汙污決决沒没沖冲況况泝溯洩泄洶汹浹浃浿𬇙涇泾涗涚涼凉淒凄淚泪淥渌淨净淩凌淪沦淵渊淶涞淺浅渙涣減减渢沨渦涡測测渾浑湊凑湋𣲗湞浈湧涌湯汤溈沩準准溝沟溡𪶄溫温溮浉溳涢溼湿滄沧滅灭滌涤滎荥滙汇滬沪滯滞滲渗滷卤滸浒滻浐滾滚滿满漁渔漊溇漍𬇹漚沤漢汉漣涟漬渍漲涨漵溆漸渐漿浆潁颍潑泼潔洁潕𣲘潙沩潚㴋潛潜潣𫞗潤润潯浔潰溃潷滗潿涠澀涩澅𣶩澆浇澇涝澐沄澗涧澠渑澤泽澦滪澩泶澫𬇕澬𫞚澮浍澱淀澾㳠濁浊濃浓濄㳡濆𣸣濕湿濘泞濚溁濛蒙濜浕濟济濤涛濧㳔濫滥濰潍濱滨濺溅濼泺濾滤濿𪵱瀂澛瀃𣽷瀅滢瀆渎瀇㲿瀉泻瀋沈瀏浏瀕濒瀘泸瀝沥瀟潇瀠潆瀦潴瀧泷瀨濑瀰弥瀲潋瀾澜灃沣灄滠灍𫞝灑洒灒𪷽灕漓灘滩灙𣺼灝灏灡㳕灣湾灤滦灧滟灩滟災灾為为烏乌烴烃無无煇𪸩煉炼煒炜煙烟煢茕煥焕煩烦煬炀煱㶽熂𪸕熅煴熉𤈶熌𤇄熒荧熓𤆡熗炝熚𤇹熡𤋏熰𬉼熱热熲颎熾炽燀𬊤燁烨燈灯燉炖燒烧燖𬊈燙烫燜焖營营燦灿燬毁燭烛燴烩燶㶶燻熏燼烬燾焘爃𫞡爄𤇃爇𦶟爍烁爐炉爖𤇭爛烂爥𪹳爧𫞠爭争爲为爺爷爾尔牀床牆墙牘牍牴牴牽牵犖荦犛牦犞𪺭犢犊犧牺狀状狹狭狽狈猌𪺽猙狰猶犹猻狲獁犸獃呆獄狱獅狮獊𪺷獎奖獨独獩𤞃獪狯獫猃獮狝獰狞獱㺍獲获獵猎獷犷獸兽獺獭獻献獼猕玀猡玁𤞤珼𫞥現现琱雕琺珐琿珲瑋玮瑒玚瑣琐瑤瑶瑩莹瑪玛瑲玱瑻𪻲瑽𪻐璉琏璊𫞩璕𬍤璗𬍡璝𪻺璡琎璣玑璦瑷璫珰璯㻅環环璵玙璸瑸璼𫞨璽玺璾𫞦璿璇瓄𪻨瓅𬍛瓊琼瓏珑瓔璎瓕𤦀瓚瓒瓛𤩽甌瓯甕瓮產产産产甦苏甯宁畝亩畢毕畫画異异畵画當当畼𪽈疇畴疊叠痙痉痠酸痮𪽪痾疴瘂痖瘋疯瘍疡瘓痪瘞瘗瘡疮瘧疟瘮瘆瘱𪽷瘲疭瘺瘘瘻瘘療疗癆痨癇痫癉瘅癐𤶊癒愈癘疠癟瘪癡痴癢痒癤疖癥症癧疬癩癞癬癣癭瘿癮瘾癰痈癱瘫癲癫發发皁皂皚皑皟𤾀皰疱皸皲皺皱盃杯盜盗盞盏盡尽監监盤盘盧卢盨𪾔盪荡眝𪾣眞真眥眦眾众睍𪾢睏困睜睁睞睐瞘眍瞜䁖瞞瞒瞤𥆧瞭瞭瞶瞆瞼睑矇蒙矉𪾸矑𪾦矓眬矚瞩矯矫硃朱硜硁硤硖硨砗硯砚碕埼碙𥐻碩硕碭砀碸砜確确碼码碽䂵磑硙磚砖磠硵磣碜磧碛磯矶磽硗磾䃅礄硚礆硷礎础礐𬒈礒𥐟礙碍礦矿礪砺礫砾礬矾礮𪿫礱砻祇祇祕秘祿禄禍祸禎祯禕祎禡祃禦御禪禅禮礼禰祢禱祷禿秃秈籼稅税稈秆稏䅉稜棱稟禀種种稱称穀谷穇䅟穌稣積积穎颖穠秾穡穑穢秽穩稳穫获穭穞窩窝窪洼窮穷窯窑窵窎窶窭窺窥竄窜竅窍竇窦竈灶竊窃竚𥩟竪竖竱𫁟競竞筆笔筍笋筧笕筴䇲箇个箋笺箏筝節节範范築筑篋箧篔筼篘𥬠篠筿篢𬕂篤笃篩筛篳筚篸𥮾簀箦簂𫂆簍篓簑蓑簞箪簡简簢𫂃簣篑簫箫簹筜簽签簾帘籃篮籅𥫣籋𥬞籌筹籔䉤籙箓籛篯籜箨籟籁籠笼籤签籩笾籪簖籬篱籮箩籲吁粵粤糉粽糝糁糞粪糧粮糰团糲粝糴籴糶粜糹纟糺𫄙糾纠紀纪紂纣紃𬘓約约紅红紆纡紇纥紈纨紉纫紋纹納纳紐纽紓纾純纯紕纰紖纼紗纱紘纮紙纸級级紛纷紜纭紝纴紞𬘘紟𫄛紡纺紬䌷紮扎細细紱绂紲绁紳绅紵纻紹绍紺绀紼绋紿绐絀绌絁𫄟終终絃弦組组絅䌹絆绊絍𫟃絎绗結结絕绝絙𫄠絛绦絝绔絞绞絡络絢绚絥𫄢給给絧𫄡絨绒絪𬘡絰绖統统絲丝絳绛絶绝絹绢絺𫄨綀𦈌綁绑綃绡綄𬘫綆绠綇𦈋綈绨綉绣綋𫟄綌绤綎𬘩綏绥綐䌼綑捆經经綖𫄧綜综綝𬘭綞缍綟𫄫綠绿綡𫟅綢绸綣绻綧𬘯綪𬘬綫线綬绶維维綯绹綰绾綱纲網网綳绷綴缀綵彩綸纶綹绺綺绮綻绽綽绰綾绫綿绵緄绲緇缁緊紧緋绯緍𦈏緑绿緒绪緓绬緔绱緗缃緘缄緙缂線线緝缉緞缎緟𫟆締缔緡缗緣缘緤𫄬緦缌編编緩缓緬缅緮𫄭緯纬緰𦈕緱缑緲缈練练緶缏緷𦈉緸𦈑緹缇緻致緼缊縈萦縉缙縊缢縋缒縍𫄰縎𦈔縐绉縑缣縕缊縗缞縛缚縝缜縞缟縟缛縣县縧绦縫缝縬𦈚縭缡縮缩縯𬙂縰𫄳縱纵縲缧縳䌸縴纤縵缦縶絷縷缕縸𫄲縹缥縺𦈐總总績绩繂𫄴繃绷繅缫繆缪繈𫄶繏𦈝繐𰬸繒缯繓𦈛織织繕缮繚缭繞绕繟𦈎繡绣繢缋繨𫄤繩绳繪绘繫系繬𫄱繭茧繮缰繯缳繰缲繳缴繶𫄷繷𫄣繸䍁繹绎繻𦈡繼继繽缤繾缱繿䍀纁𫄸纆𬙊纇颣纈缬纊纩續续纍累纏缠纓缨纔才纕𬙋纖纤纗𫄹纘缵纚𫄥纜缆缽钵罃䓨罈坛罌罂罎坛罰罚罵骂罷罢羅罗羆罴羈羁羋芈羣群羥羟羨羡義义羵𫅗羶膻習习翫玩翬翚翹翘翽翙耬耧耮耢聖圣聞闻聯联聰聪聲声聳耸聵聩聶聂職职聹聍聻𫆏聽听聾聋肅肃脅胁脈脉脛胫脣唇脥𣍰脩修脫脱脹胀腎肾腖胨腡脶腦脑腪𣍯腫肿腳脚腸肠膃腽膕腘膚肤膞䏝膠胶膢𦝼膩腻膹𪱥膽胆膾脍膿脓臉脸臍脐臏膑臗𣎑臘腊臚胪臟脏臠脔臢臜臥卧臨临臺台與与興兴舉举舊旧舘馆艙舱艣𫇛艤舣艦舰艫舻艱艰艷艳芻刍苧苎茲兹荊荆莊庄莖茎莢荚莧苋菕𰰨華华菴庵菸烟萇苌萊莱萬万萴荝萵莴葉叶葒荭葝𫈎葤荮葦苇葯药葷荤蒍𫇭蒐搜蒓莼蒔莳蒕蒀蒞莅蒭𫇴蒼苍蓀荪蓆席蓋盖蓧𦰏蓮莲蓯苁蓴莼蓽荜蔄𬜬蔔卜蔘参蔞蒌蔣蒋蔥葱蔦茑蔭荫蔯𫈟蔿𫇭蕁荨蕆蒇蕎荞蕒荬蕓芸蕕莸蕘荛蕝𫈵蕢蒉蕩荡蕪芜蕭萧蕳𫈉蕷蓣蕽𫇽薀蕰薆𫉁薈荟薊蓟薌芗薑姜薔蔷薘荙薟莶薦荐薩萨薳䓕薴苧薵䓓薹苔薺荠藉藉藍蓝藎荩藝艺藥药藪薮藭䓖藴蕴藶苈藷𫉄藹蔼藺蔺蘀萚蘄蕲蘆芦蘇苏蘊蕴蘋苹蘚藓蘞蔹蘟𦻕蘢茏蘭兰蘺蓠蘿萝虆蔂虉𬟁處处虛虚虜虏號号虧亏虯虬蛺蛱蛻蜕蜆蚬蝀𬟽蝕蚀蝟猬蝦虾蝨虱蝸蜗螄蛳螞蚂螢萤螮䗖螻蝼螿螀蟂𫋇蟄蛰蟈蝈蟎螨蟘𫋌蟜𫊸蟣虮蟬蝉蟯蛲蟲虫蟳𫊻蟶蛏蟻蚁蠀𧏗蠁蚃蠅蝇蠆虿蠍蝎蠐蛴蠑蝾蠔蚝蠙𧏖蠟蜡蠣蛎蠦𫊮蠨蟏蠱蛊蠶蚕蠻蛮蠾𧑏衆众衊蔑術术衕同衚胡衛卫衝冲衹衹袞衮裊袅裏里補补裝装裡里製制複复褌裈褘袆褲裤褳裢褸褛褻亵襀𫌀襇裥襉裥襏袯襓𫋹襖袄襗𫋷襘𫋻襝裣襠裆襤褴襪袜襬摆襯衬襰𧝝襲袭襴襕襵𫌇覆覆覈核見见覎觃規规覓觅視视覘觇覛𫌪覡觋覥觍覦觎親亲覬觊覯觏覲觐覷觑覹𫌭覺觉覼𫌨覽览覿觌觀观觴觞觶觯觸触訁讠訂订訃讣計计訊讯訌讧討讨訏𬣙訐讦訑𫍙訒讱訓训訕讪訖讫託托記记訛讹訜𫍛訝讶訞𫍚訟讼訢䜣訣诀訥讷訨𫟞訩讻訪访設设許许訴诉訶诃診诊註注証证詀𧮪詁诂詆诋詊𫟟詎讵詐诈詑𫍡詒诒詓𫍜詔诏評评詖诐詗诇詘诎詛诅詝𬣞詞词詠咏詡诩詢询詣诣試试詩诗詪𬣳詫诧詬诟詭诡詮诠詰诘話话該该詳详詵诜詷𫍣詼诙詿诖誂𫍥誄诔誅诛誆诓誇夸誋𫍪誌志認认誑诳誒诶誕诞誘诱誚诮語语誠诚誡诫誣诬誤误誥诰誦诵誨诲說说誫𫍨説说誰谁課课誳𫍮誴𫟡誶谇誷𫍬誹诽誺𫍧誼谊誾訚調调諂谄諄谆談谈諉诿請请諍诤諏诹諑诼諒谅諓𬣡論论諗谂諛谀諜谍諝谞諞谝諟𬤊諡谥諢诨諣𫍩諤谔諥𫍳諦谛諧谐諫谏諭谕諮咨諯𫍱諰𫍰諱讳諲𬤇諳谙諴𫍯諶谌諷讽諸诸諺谚諼谖諾诺謀谋謁谒謂谓謄誊謅诌謆𫍸謉𫍷謊谎謎谜謏𫍲謐谧謔谑謖谡謗谤謙谦謚谥講讲謝谢謠谣謡谣謨谟謫谪謬谬謭谫謯𫍹謱𫍴謳讴謸𫍵謹谨謾谩譁哗譂𫟠譅𰶎譆𫍻證证譊𫍢譎谲譏讥譑𫍤譓𬤝譖谮識识譙谯譚谭譜谱譞𫍽譟噪譨𫍦譫谵譭毁譯译議议譴谴護护譸诪譽誉譾谫讀读讅谉變变讋詟讌䜩讎雠讒谗讓让讕谰讖谶讚赞讜谠讞谳豈岂豎竖豐丰豔艳豬猪豵𫎆豶豮貓猫貗𫎌貙䝙貝贝貞贞貟贠負负財财貢贡貧贫貨货販贩貪贪貫贯責责貯贮貰贳貲赀貳贰貴贵貶贬買买貸贷貺贶費费貼贴貽贻貿贸賀贺賁贲賂赂賃赁賄贿賅赅資资賈贾賊贼賑赈賒赊賓宾賕赇賙赒賚赉賜赐賝𫎩賞赏賟𧹖賠赔賡赓賢贤賣卖賤贱賦赋賧赕質质賫赍賬账賭赌賰䞐賴赖賵赗賺赚賻赙購购賽赛賾赜贃𧹗贄贽贅赘贇赟贈赠贉𫎫贊赞贋赝贍赡贏赢贐赆贑𫎬贓赃贔赑贖赎贗赝贚𫎦贛赣贜赃赬赪趕赶趙赵趨趋趲趱跡迹踐践踰逾踴踊蹌跄蹔𫏐蹕跸蹟迹蹠跖蹣蹒蹤踪蹳𫏆蹺跷蹻𫏋躂跶躉趸躊踌躋跻躍跃躎䟢躑踯躒跞躓踬躕蹰躘𨀁躚跹躝𨅬躡蹑躥蹿躦躜躪躏軀躯軉𨉗車车軋轧軌轨軍军軏𫐄軑轪軒轩軔轫軕𫐅軗𨐅軛轭軜𫐇軝𬨂軟软軤轷軨𫐉軫轸軬𫐊軲轱軷𫐈軸轴軹轵軺轺軻轲軼轶軾轼軿𫐌較较輄𨐈輅辂輇辁輈辀載载輊轾輋𪨶輒辄輓挽輔辅輕轻輖𫐏輗𫐐輛辆輜辎輝辉輞辋輟辍輢𫐎輥辊輦辇輨𫐑輩辈輪轮輬辌輮𫐓輯辑輳辏輶𬨎輷𫐒輸输輻辐輼辒輾辗輿舆轀辒轂毂轄辖轅辕轆辘轇𫐖轉转轊𫐕轍辙轎轿轐𫐗轔辚轗𫐘轟轰轠𫐙轡辔轢轹轣𫐆轤轳辦办辭辞辮辫辯辩農农迴回逕迳這这連连週周進进遊游運运過过達达違违遙遥遜逊遞递遠远遡溯適适遱𫐷遲迟遷迁選选遺遗遼辽邁迈還还邇迩邊边邏逻邐逦郟郏郵邮鄆郓鄉乡鄒邹鄔邬鄖郧鄟𫑘鄧邓鄩𬩽鄭郑鄰邻鄲郸鄳𫑡鄴邺鄶郐鄺邝酇酂酈郦醃腌醖酝醜丑醞酝醟蒏醣糖醫医醬酱醱酦醲𬪩醶𫑷釀酿釁衅釃酾釅酽釋释釐厘釒钅釓钆釔钇釕钌釗钊釘钉釙钋釚𫟲針针釟𫓥釣钓釤钐釦扣釧钏釨𫓦釩钒釲𫟳釳𨰿釴𬬩釵钗釷钍釹钕釺钎釾䥺釿𬬱鈀钯鈁钫鈃钘鈄钭鈅钥鈆𫓪鈇𫓧鈈钚鈉钠鈋𨱂鈍钝鈎钩鈐钤鈑钣鈒钑鈔钞鈕钮鈖𫟴鈗𫟵鈛𫓨鈞钧鈠𨱁鈡钟鈣钙鈥钬鈦钛鈧钪鈮铌鈯𨱄鈰铈鈲𨱃鈳钶鈴铃鈷钴鈸钹鈹铍鈺钰鈽钸鈾铀鈿钿鉀钾鉁𨱅鉅巨鉆钻鉈铊鉉铉鉊𬬿鉋铇鉍铋鉑铂鉔𫓬鉕钷鉗钳鉚铆鉛铅鉝𫟷鉞钺鉠𫓭鉢钵鉤钩鉥𬬸鉦钲鉧𬭁鉬钼鉭钽鉮𬬹鉳锫鉶铏鉷𫟹鉸铰鉺铒鉻铬鉽𫟸鉾𫓴鉿铪銀银銁𫓲銂𫟻銃铳銅铜銈𫓯銊𫓰銍铚銏𫟶銑铣銓铨銖铢銘铭銚铫銛铦銜衔銠铑銣铷銥铱銦铟銨铵銩铥銪铕銫铯銬铐銱铞銳锐銶𨱇銷销銹锈銻锑銼锉鋁铝鋂𰾄鋃锒鋅锌鋇钡鋉𨱈鋌铤鋏铗鋐𬭎鋒锋鋗𫓶鋙铻鋝锊鋟锓鋠𫓵鋣铘鋤锄鋥锃鋦锔鋨锇鋩铓鋪铺鋭锐鋮铖鋯锆鋰锂鋱铽鋶锍鋸锯鋹𬬮鋼钢錀𬬭錁锞錂𨱋錄录錆锖錇锫錈锩錏铔錐锥錒锕錕锟錘锤錙锱錚铮錛锛錜𫓻錝𫓽錞𬭚錟锬錠锭錡锜錢钱錤𫓹錥𫓾錦锦錨锚錩锠錫锡錮锢錯错録录錳锰錶表錸铼錼镎錽𫓸鍀锝鍁锨鍃锪鍄𨱉鍅钫鍆钔鍇锴鍈锳鍉𫔂鍊炼鍋锅鍍镀鍒𫔄鍔锷鍘铡鍚钖鍛锻鍠锽鍤锸鍥锲鍩锘鍬锹鍭𬭤鍮𨱎鍰锾鍵键鍶锶鍺锗鍼针鍾钟鎂镁鎄锿鎇镅鎈𫟿鎊镑鎌镰鎍𫔅鎓𬭩鎔镕鎖锁鎘镉鎙𫔈鎚锤鎛镈鎝𨱏鎞𫔇鎡镃鎢钨鎣蓥鎦镏鎧铠鎩铩鎪锼鎬镐鎭镇鎮镇鎯𨱍鎰镒鎲镋鎳镍鎵镓鎶鿔鎷𨰾鎸镌鎿镎鏃镞鏆𨱌鏇旋鏈链鏉𨱒鏌镆鏍镙鏏𬭬鏐镠鏑镝鏗铿鏘锵鏚𬭭鏜镗鏝镘鏞镛鏟铲鏡镜鏢镖鏤镂鏥𫔊鏦𫓩鏨錾鏰镚鏵铧鏷镤鏹镪鏺䥽鏻𬭸鏽锈鏾𫔌鐃铙鐄𨱑鐇𫔍鐈𫓱鐋铴鐍𫔎鐎𨱓鐏𨱔鐐镣鐒铹鐓镦鐔镡鐘钟鐙镫鐝镢鐠镨鐥䦅鐦锎鐧锏鐨镄鐩𬭼鐪𫓺鐫镌鐮镰鐯䦃鐲镯鐳镭鐵铁鐶镮鐸铎鐺铛鐼𫔁鐽𫟼鐿镱鑀𰾭鑄铸鑉𫠁鑊镬鑌镔鑑鉴鑒鉴鑔镲鑕锧鑞镴鑠铄鑣镳鑥镥鑪𬬻鑭镧鑰钥鑱镵鑲镶鑴𫔔鑷镊鑹镩鑼锣鑽钻鑾銮鑿凿钁镢钂镋長长門门閂闩閃闪閆闫閈闬閉闭開开閌闶閍𨸂閎闳閏闰閐𨸃閑闲閒闲間间閔闵閗𫔯閘闸閝𫠂閞𫔰閡阂閣阁閤合閥阀閨闺閩闽閫阃閬阆閭闾閱阅閲阅閵𫔴閶阊閹阉閻阎閼阏閽阍閾阈閿阌闃阒闆板闇暗闈闱闉𬮱闊阔闋阕闌阑闍阇闐阗闑𫔶闒阘闓闿闔阖闕阙闖闯關关闞阚闠阓闡阐闢辟闤阛闥闼阪阪陘陉陝陕陞升陣阵陰阴陳陈陸陆陽阳隉陧隊队階阶隑𬮿隕陨際际隤𬯎隨随險险隮𬯀隯陦隱隐隴陇隸隶隻只雋隽雖虽雙双雛雏雜杂雞鸡離离難难雲云電电霑沾霢霡霣𫕥霧雾霼𪵣霽霁靂雳靄霭靆叇靈灵靉叆靚靓靜静靝靔靦腼靧𫖃靨靥鞏巩鞝绱鞦秋鞽鞒鞾𫖇韁缰韃鞑韆千韉鞯韋韦韌韧韍韨韓韩韙韪韚𫠅韛𫖔韜韬韝鞲韞韫韠𫖒韻韵響响頁页頂顶頃顷項项順顺頇顸須须頊顼頌颂頍𫠆頎颀頏颃預预頑顽頒颁頓顿頔𬱖頗颇領领頜颌頠𬱟頡颉頤颐頦颏頫𫖯頭头頮颒頰颊頲颋頴颕頵𫖳頷颔頸颈頹颓頻频頽颓顂𩓋顃𩖖顅𫖶顆颗題题額额顎颚顏颜顒颙顓颛顔颜顗𫖮願愿顙颡顛颠類类顢颟顣𫖹顥颢顧顾顫颤顬颥顯显顰颦顱颅顳颞顴颧風风颭飐颮飑颯飒颰𩙥颱台颳刮颶飓颷𩙪颸飔颺飏颻飖颼飕颾𩙫飀飗飄飘飆飙飈飚飋𫗋飛飞飠饣飢饥飣饤飥饦飦𫗞飩饨飪饪飫饫飭饬飯饭飱飧飲饮飴饴飵𫗢飶𫗣飼饲飽饱飾饰飿饳餃饺餄饸餅饼餈糍餉饷養养餌饵餎饹餏饻餑饽餒馁餓饿餔𫗦餕馂餖饾餗𫗧餘余餚肴餛馄餜馃餞饯餡馅餦𫗠餧𫗪館馆餪𫗬餫𫗥餬糊餭𫗮餱糇餳饧餵喂餶馉餷馇餸𩠌餺馎餼饩餾馏餿馊饁馌饃馍饅馒饈馐饉馑饊馓饋馈饌馔饑饥饒饶饗飨饘𫗴饜餍饞馋饟𫗵饠𫗩饢馕馬马馭驭馮冯馯𫘛馱驮馳驰馴驯馹驲馼𫘜駁驳駃𫘝駉𬳶駊𫘟駎𩧨駐驻駑驽駒驹駓𬳵駔驵駕驾駘骀駙驸駚𩧫駛驶駝驼駞𫘞駟驷駡骂駢骈駤𫘠駧𩧲駩𩧴駪𬳽駫𫘡駭骇駰骃駱骆駶𩧺駸骎駻𫘣駼𬳿駿骏騁骋騂骍騃𫘤騄𫘧騅骓騉𫘥騊𫘦騌骔騍骒騎骑騏骐騑𬴂騔𩨀騖骛騙骗騚𩨊騜𫘩騝𩨃騞𬴃騟𩨈騠𫘨騤骙騧䯄騪𩨄騫骞騭骘騮骝騰腾騱𫘬騴𫘫騵𫘪騶驺騷骚騸骟騻𫘭騼𫠋騾骡驀蓦驁骜驂骖驃骠驄骢驅驱驊骅驋𩧯驌骕驍骁驎𬴊驏骣驓𫘯驕骄驗验驙𫘰驚惊驛驿驟骤驢驴驤骧驥骥驦骦驨𫘱驪骊驫骉骯肮髏髅髒脏體体髕髌髖髋髮发鬆松鬍胡鬖𩭹鬚须鬠𫘽鬢鬓鬥斗鬧闹鬨哄鬩阋鬮阄鬱郁鬹鬶魎魉魘魇魚鱼魛鱽魟𫚉魢鱾魥𩽹魦𫚌魨鲀魯鲁魴鲂魵𫚍魷鱿魺鲄魽𫠐鮀𬶍鮁鲅鮃鲆鮄𫚒鮅𫚑鮆𫚖鮈𬶋鮊鲌鮋鲉鮍鲏鮎鲇鮐鲐鮑鲍鮒鲋鮓鲊鮚鲒鮜鲘鮝鲞鮞鲕鮟𩽾鮠𬶏鮡𬶐鮣䲟鮤𫚓鮦鲖鮪鲔鮫鲛鮭鲑鮮鲜鮯𫚗鮰𫚔鮳鲓鮵𫚛鮶鲪鮸𩾃鮺鲝鮿𫚚鯀鲧鯁鲠鯄𩾁鯆𫚙鯇鲩鯉鲤鯊鲨鯒鲬鯔鲻鯕鲯鯖鲭鯗鲞鯛鲷鯝鲴鯞𫚡鯡鲱鯢鲵鯤鲲鯧鲳鯨鲸鯪鲮鯫鲰鯬𫚞鯰鲶鯱𩾇鯴鲺鯶𩽼鯷鳀鯻𬶟鯽鲫鯾𫚣鯿鳊鰁鳈鰂鲗鰃鳂鰆䲠鰈鲽鰉鳇鰊𬶠鰋𫚢鰌䲡鰍鳅鰏鲾鰐鳄鰑𫚊鰒鳆鰓鳃鰕𫚥鰛鳁鰜鳒鰟鳑鰠鳋鰣鲥鰤𫚕鰥鳏鰦𫚤鰧䲢鰨鳎鰩鳐鰫𫚦鰭鳍鰮鳁鰱鲢鰲鳌鰳鳓鰵鳘鰶𬶭鰷鲦鰹鲣鰺鲹鰻鳗鰼鳛鰽𫚧鰾鳔鱀𬶨鱂鳉鱄𫚋鱅鳙鱆𫠒鱇𩾌鱈鳕鱉鳖鱊𫚪鱒鳟鱔鳝鱖鳜鱗鳞鱘鲟鱚𬶮鱝鲼鱟鲎鱠鲙鱢𫚫鱣鳣鱤鳡鱧鳢鱨鲿鱭鲚鱮𫚈鱯鳠鱲𫚭鱷鳄鱸鲈鱺鲡鳥鸟鳧凫鳩鸠鳬凫鳲鸤鳳凤鳴鸣鳶鸢鳷𫛛鳼𪉃鳽𫛚鳾䴓鴀𫛜鴃𫛞鴅𫛝鴆鸩鴇鸨鴉鸦鴐𫛤鴒鸰鴔𫛡鴕鸵鴗𫁡鴛鸳鴜𪉈鴝鸲鴞鸮鴟鸱鴣鸪鴥𫛣鴦鸯鴨鸭鴮𫛦鴯鸸鴰鸹鴲𪉆鴳𫛩鴴鸻鴷䴕鴻鸿鴽𫛪鴿鸽鵁䴔鵂鸺鵃鸼鵊𫛥鵏𬷕鵐鹀鵑鹃鵒鹆鵓鹁鵚𪉍鵜鹈鵝鹅鵟𫛭鵠鹄鵡鹉鵧𫛨鵩𫛳鵪鹌鵫𫛱鵬鹏鵮鹐鵯鹎鵰雕鵲鹊鵷鹓鵾鹍鶄䴖鶇鸫鶉鹑鶊鹒鶌𫛵鶒𫛶鶓鹋鶖鹙鶗𫛸鶘鹕鶚鹗鶠𬸘鶡鹖鶥鹛鶦𫛷鶩鹜鶪䴗鶬鸧鶭𫛯鶯莺鶰𫛫鶱𬸣鶲鹟鶴鹤鶹鹠鶺鹡鶻鹘鶼鹣鶿鹚鷀鹚鷁鹢鷂鹞鷄鸡鷅𫛽鷉䴘鷊鹝鷐𫜀鷓鹧鷔𪉑鷖鹥鷗鸥鷙鸷鷚鹨鷟𬸦鷣𫜃鷤𫛴鷥鸶鷦鹪鷨𪉊鷩𫜁鷫鹔鷭𬸪鷯鹩鷲鹫鷳鹇鷴鹇鷷𫜄鷸鹬鷹鹰鷺鹭鷽鸴鷿𬸯鸂㶉鸇鹯鸊䴙鸋𫛢鸌鹱鸏鹲鸑𬸚鸕鸬鸗𫛟鸘鹴鸚鹦鸛鹳鸝鹂鸞鸾鹵卤鹹咸鹺鹾鹼碱鹽盐麗丽麥麦麨𪎊麩麸麪面麫面麬𤿲麯曲麲𪎉麳𪎌麴曲麵面麷𫜑麼么麽么黃黄黌黉點点黨党黲黪黴霉黶黡黷黩黽黾黿鼋鼂鼌鼉鼍鼕冬鼴鼹齊齐齋斋齎赍齏齑齒齿齔龀齕龁齗龂齘𬹼齙龅齜龇齟龃齠龆齡龄齣出齦龈齧啮齩𫜪齪龊齬龉齭𫜭齮𬺈齯𫠜齰𫜬齲龋齴𫜮齶腭齷龌齼𬺓齾𫜰龍龙龎厐龐庞龑䶮龓𫜲龔龚龕龛龜龟龭𩨎龯𨱆鿁䜤鿓鿒𠁞𠀾𠌥𠆿𠏢𠉗𠐊𫝋𠗣㓆𠞆𠛆𠠎𠚳𠬙𪠡𠽃𪠺𠿕𪜎𡂡𪢒𡃄𪡺𡃕𠴛𡃤𪢐𡄔𠴢𡄣𠵸𡅏𠲥𡅯𪢖𡑍𫭼𡑭𡋗𡓁𪤄𡓾𡋀𡔖𡍣𡞵㛟𡟫𫝪𡠹㛿𡢃㛠𡮉𡭜𡮣𡭬𡳳𡳃𡸗𪨩𡹬𪨹𡻕岁𡽗𡸃𡾱㟜𡿖𪩛𢍰𪪴𢠼𢙑𢣐𪬚𢣚𢘝𢣭𢘞𢤩𪫡𢤱𢘙𢤿𪬯𢯷𪭝𢶒𪭯𢶫𢫞𢷮𢫊𢹿𢬦𢺳𪮳𣈶暅𣋋𣈣𣍐𫧃𣙎㭣𣜬𪳗𣝕𣘷𣞻𣘓𣠩𣞎𣠲𣑶𣯩𣯣𣯴𣭤𣯶毶𣽏𪶮𣾷㳢𣿉𣶫𤁣𣺽𤄷𪶒𤅶𣷷𤑳𤎻𤑹𪹀𤒎𤊀𤒻𪹹𤓌𪹠𤓎𤎺𤓩𤊰𤘀𪺣𤛮𤙯𤛱𫞢𤜆𪺪𤠮𪺸𤢟𤝢𤢻𢢐𤩂𫞧𤪺㻘𤫩㻏𤬅𪼴𤳷𪽝𤳸𤳄𤷃𪽭𤸫𤶧𤺔𪽴𥊝𥅿𥌃𥅘𥏝𪿊𥕥𥐰𥖅𥐯𥖲𪿞𥗇𪿵𥗽𬒗𥜐𫀓𥜰𫀌𥞵𥞦𥢢䅪𥢶𫞷𥢷𫀮𥨐𥧂𥪂𥩺𥯤𫁳𥴨𫂖𥴼𫁺𥵃𥱔𥵊𥭉𥶽𫁱𥸠𥮋𥻦𫂿𥼽𥹥𥽖𥺇𥾯𫄝𥿊𦈈𦀖𫄦𦂅𦈒𦃄𦈗𦃩𫄯𦅇𫄪𦅈𫄵𦆲𫟇𦒀𫅥𦔖𫅼𦘧𡳒𦟼𫆝𦠅𫞅𦡝𫆫𦢈𣍨𦣎𦟗𦧺𫇘𦪙䑽𦪽𦨩𦱌𫇪𦾟𦶻𧎈𧌥𧒯𫊹𧔥𧒭𧕟𧉐𧜗䘞𧜵䙊𧝞䘛𧞫𫌋𧟀𧝧𧡴𫌫𧢄𫌬𧦝𫍞𧦧𫍟𧩕𫍭𧩙䜥𧩼𫍶𧫝𫍺𧬤𫍼𧭈𫍾𧭹𫍐𧳟𧳕𧵳䞌𧶔𧹓𧶧䞎𧷎𪠀𧸘𫎨𧹈𪥠𧽯𫎸𨂐𫏌𨄣𨀱𨅍𨁴𨆪𫏕𨇁𧿈𨇞𨅫𨇤𫏨𨇰𫏞𨇽𫏑𨈊𨂺𨈌𨄄𨊰䢀𨊸䢁𨊻𨐆𨋢䢂𨌈𫐍𨍰𫐔𨎌𫐋𨎮𨐉𨏠𨐇𨏥𨐊𨞺𫟫𨟊𫟬𨢿𨡙𨣈𨡺𨣞𨟳𨣧𨠨𨤻𨤰𨥛𨱀𨥟𫓫𨦫䦀𨧀𬭊𨧜䦁𨧰𫟽𨧱𨱊𨨏𬭛𨨛𫓼𨨢𫓿𨩰𫟾𨪕𫓮𨫒𨱐𨬖𫔏𨭆𬭶𨭎𬭳𨭖𫔑𨭸𫔐𨮂𨱕𨮳𫔒𨯅䥿𨯟𫔓𨰃𫔉𨰋𫓳𨰥𫔕𨰲𫔃𨲳𫔖𨳑𨸁𨳕𨸀𨴗𨸅𨴹𫔲𨵩𨸆𨵸𨸇𨶀𨸉𨶏𨸊𨶮𨸌𨶲𨸋𨷲𨸎𨼳𫔽𨽏𨸘𩀨𫕚𩅙𫕨𩎖𫖑𩎢𩏾𩏂𫖓𩏠𫖖𩏪𩏽𩏷𫃗𩑔𫖪𩒎𫖭𩓣𩖕𩓥𫖵𩔑𫖷𩔳𫖴𩖰𫠇𩗀𩙦𩗓𫗈𩗴𫗉𩘀𩙩𩘝𩙭𩘹𩙨𩘺𩙬𩙈𩙰𩚛𩟿𩚥𩠀𩚩𫗡𩚵𩠁𩛆𩠂𩛌𫗤𩛡𫗨𩛩𩠃𩜇𩠉𩜦𩠆𩜵𩠊𩝔𩠋𩝽𫗳𩞄𩠎𩞦𩠏𩞯䭪𩟐𩠅𩟗𫗚𩠴𩠠𩡣𩡖𩡺𩧦𩢡𩧬𩢴𩧵𩢸𩧳𩢾𩧮𩣏𩧶𩣑䯃𩣫𩧸𩣵𩧻𩣺𩧼𩤊𩧩𩤙𩨆𩤲𩨉𩤸𩨅𩥄𩨋𩥇𩨍𩥉𩧱𩥑𩨌𩦠𫠌𩧆𩨐𩭙𩬣𩯁𫙂𩯳𩯒𩰀𩬤𩰹𩰰𩳤𩲒𩴵𩴌𩵦𫠏𩵩𩽺𩵹𩽻𩶁𫚎𩶘䲞𩶰𩽿𩶱𩽽𩷰𩾄𩸃𩾅𩸄𫚝𩸡𫚟𩸦𩾆𩻗𫚨𩻬𫚩𩻮𫚘𩼶𫚬𩽇𩾎𩿅𫠖𩿤𫛠𩿪𪉄𪀖𫛧𪀦𪉅𪀾𪉋𪁈𪉉𪁖𪉌𪂆𪉎𪃍𪉐𪃏𪉏𪃒𫛻𪃧𫛹𪄆𪉔𪄕𪉒𪅂𫜂𪆷𫛾𪇳𪉕𪈼𱊜𪉸𫜊𪋿𫧮𪌭𫜓𪍠𫜕𪓰𫜟𪔵𪔭𪘀𪚏𪘯𪚐𪙏𫜯𪟖𠛾𪷓𣶭𫒡𫓷𫜦𫜫", [["一目瞭然","一目了然"],["上鍊","上链"],["不瞭解","不了解"],["么麼","幺麽"],["么麽","幺麽"],["乾乾淨淨","干干净净"],["乾乾脆脆","干干脆脆"],["乾元","乾元"],["乾卦","乾卦"],["乾嘉","乾嘉"],["乾圖","乾图"],["乾坤","乾坤"],["乾坤一擲","乾坤一掷"],["乾坤再造","乾坤再造"],["乾坤大挪移","乾坤大挪移"],["乾宅","乾宅"],["乾斷","乾断"],["乾旦","乾旦"],["乾曜","乾曜"],["乾清宮","乾清宫"],["乾盛世","乾盛世"],["乾紅","乾红"],["乾綱","乾纲"],["乾縣","乾县"],["乾象","乾象"],["乾造","乾造"],["乾道","乾道"],["乾陵","乾陵"],["乾隆","乾隆"],["乾隆年間","乾隆年间"],["乾隆皇帝","乾隆皇帝"],["二噁英","二𫫇英"],["以免藉口","以免借口"],["以功覆過","以功复过"],["侔德覆載","侔德复载"],["傢俱","家具"],["傷亡枕藉","伤亡枕藉"],["八濛山","八濛山"],["凌藉","凌借"],["出醜狼藉","出丑狼藉"],["函覆","函复"],["千鍾粟","千锺粟"],["反反覆覆","反反复复"],["反覆","反复"],["反覆思維","反复思维"],["反覆思量","反复思量"],["反覆性","反复性"],["名覆金甌","名复金瓯"],["哪吒","哪吒"],["回覆","回复"],["壺裏乾坤","壶里乾坤"],["大目乾連冥間救母變文","大目乾连冥间救母变文"],["宫商角徵羽","宫商角徵羽"],["射覆","射复"],["尼乾子","尼乾子"],["尼乾陀","尼乾陀"],["幺麼","幺麽"],["幺麼小丑","幺麽小丑"],["幺麼小醜","幺麽小丑"],["康乾","康乾"],["張法乾","张法乾"],["彷彿","仿佛"],["彷徨","彷徨"],["徵弦","徵弦"],["徵絃","徵弦"],["徵羽摩柯","徵羽摩柯"],["徵聲","徵声"],["徵調","徵调"],["徵音","徵音"],["情有獨鍾","情有独钟"],["憑藉","凭借"],["憑藉着","凭借着"],["手鍊","手链"],["扭轉乾坤","扭转乾坤"],["找藉口","找借口"],["拉鍊","拉链"],["拉鍊工程","拉链工程"],["拜覆","拜复"],["據瞭解","据了解"],["文錦覆阱","文锦复阱"],["於世成","於世成"],["於乎","於乎"],["於仲完","於仲完"],["於倫","於伦"],["於其一","於其一"],["於則","於则"],["於勇明","於勇明"],["於呼哀哉","於呼哀哉"],["於單","於单"],["於坦","於坦"],["於崇文","於崇文"],["於忠祥","於忠祥"],["於惟一","於惟一"],["於戲","於戏"],["於敖","於敖"],["於梨華","於梨华"],["於清言","於清言"],["於潛","於潜"],["於琳","於琳"],["於穆","於穆"],["於竹屋","於竹屋"],["於菟","於菟"],["於邑","於邑"],["於陵子","於陵子"],["旋乾轉坤","旋乾转坤"],["旋轉乾坤","旋转乾坤"],["旋轉乾坤之力","旋转乾坤之力"],["明瞭","明了"],["明覆","明复"],["書中自有千鍾粟","书中自有千锺粟"],["有序","有序"],["朝乾夕惕","朝乾夕惕"],["木吒","木吒"],["李乾德","李乾德"],["李澤鉅","李泽钜"],["李鍊福","李链福"],["李鍾郁","李锺郁"],["樊於期","樊於期"],["沈沒","沉没"],["沈沒成本","沉没成本"],["沈積","沉积"],["沈船","沉船"],["沈默","沉默"],["流徵","流徵"],["浪蕩乾坤","浪荡乾坤"],["滑藉","滑借"],["無序","无序"],["牴牾","抵牾"],["牴觸","抵触"],["狐藉虎威","狐借虎威"],["珍珠項鍊","珍珠项链"],["甚鉅","甚钜"],["申覆","申复"],["畢昇","毕昇"],["發覆","发复"],["瞭如","了如"],["瞭如指掌","了如指掌"],["瞭望","瞭望"],["瞭然","了然"],["瞭然於心","了然于心"],["瞭若指掌","了若指掌"],["瞭解","了解"],["瞭解到","了解到"],["示覆","示复"],["神祇","神祇"],["稟覆","禀复"],["竺乾","竺乾"],["答覆","答复"],["篤麼","笃麽"],["簡單明瞭","简单明了"],["籌畫","筹划"],["素藉","素借"],["老態龍鍾","老态龙钟"],["肘手鍊足","肘手链足"],["茵藉","茵借"],["萬鍾","万锺"],["蒜薹","蒜薹"],["蕓薹","芸薹"],["蕩覆","荡复"],["蕭乾","萧乾"],["藉代","借代"],["藉以","借以"],["藉助","借助"],["藉助於","借助于"],["藉卉","借卉"],["藉口","借口"],["藉喻","借喻"],["藉寇兵","借寇兵"],["藉寇兵齎盜糧","借寇兵赍盗粮"],["藉手","借手"],["藉據","借据"],["藉故","借故"],["藉故推辭","借故推辞"],["藉方","借方"],["藉條","借条"],["藉槁","借槁"],["藉機","借机"],["藉此","借此"],["藉此機會","借此机会"],["藉甚","借甚"],["藉由","借由"],["藉着","借着"],["藉端","借端"],["藉端生事","借端生事"],["藉箸代籌","借箸代筹"],["藉草枕塊","借草枕块"],["藉藉","藉藉"],["藉藉无名","藉藉无名"],["藉詞","借词"],["藉讀","借读"],["藉資","借资"],["衹得","只得"],["衹見樹木","只见树木"],["衹見樹木不見森林","只见树木不见森林"],["袖裏乾坤","袖里乾坤"],["覆上","复上"],["覆住","复住"],["覆信","复信"],["覆冒","复冒"],["覆呈","复呈"],["覆命","复命"],["覆墓","复墓"],["覆宗","复宗"],["覆帳","复帐"],["覆幬","复帱"],["覆成","复成"],["覆按","复按"],["覆文","复文"],["覆杯","复杯"],["覆校","复校"],["覆瓿","复瓿"],["覆盂","复盂"],["覆盆","覆盆"],["覆盆子","覆盆子"],["覆盤","覆盘"],["覆育","复育"],["覆蕉尋鹿","复蕉寻鹿"],["覆逆","复逆"],["覆醢","复醢"],["覆醬瓿","复酱瓿"],["覆電","复电"],["覆露","复露"],["覆鹿尋蕉","复鹿寻蕉"],["覆鹿遺蕉","复鹿遗蕉"],["覆鼎","复鼎"],["見覆","见复"],["角徵","角徵"],["角徵羽","角徵羽"],["計畫","计划"],["變徵","变徵"],["變徵之聲","变徵之声"],["變徵之音","变徵之音"],["貂覆額","貂复额"],["買臣覆水","买臣复水"],["踅門瞭戶","踅门了户"],["躪藉","躏借"],["郭子乾","郭子乾"],["酒逢知己千鍾少","酒逢知己千锺少"],["酒逢知己千鍾少話不投機半句多","酒逢知己千锺少话不投机半句多"],["醞藉","酝借"],["重覆","重复"],["金吒","金吒"],["金鍊","金链"],["鈞覆","钧复"],["鉅子","钜子"],["鉅萬","钜万"],["鉅防","钜防"],["鉸鍊","铰链"],["銀鍊","银链"],["錢鍾書","钱锺书"],["鍊墜","链坠"],["鍊子","链子"],["鍊形","链形"],["鍊條","链条"],["鍊錘","链锤"],["鍊鎖","链锁"],["鍛鍾","锻锺"],["鍾繇","钟繇"],["鍾萬梅","锺万梅"],["鍾重發","锺重发"],["鍾鍛","锺锻"],["鍾馗","锺馗"],["鎖鍊","锁链"],["鐵鍊","铁链"],["鑽石項鍊","钻石项链"],["雁杳魚沈","雁杳鱼沉"],["雖覆能復","虽覆能复"],["電覆","电复"],["露覆","露复"],["項鍊","项链"],["頗覆","颇复"],["頸鍊","颈链"],["顛乾倒坤","颠乾倒坤"],["顛倒乾坤","颠倒乾坤"],["顧藉","顾借"],["麼些族","麽些族"],["黄鍾公","黄锺公"],["龍鍾","龙钟"]]);
/* Shadowrocket 2.1.3. Bounded automatic continuation for srv3 captions. */
(function () {
  "use strict";

  const PARAM = "__sryt";
  const SLOT_COUNT = 32;
  const INTENT_TTL = 120_000;
  const RELOAD_TTL = 60_000;
  const MAX_ROUNDS = 4;
  const CHAIN_TTL = 14_000;
  const CHAIN_POST_LIMIT = 48;
  const CHAIN_GET_LIMIT = 16;
  const REPLAY_TTL = 30_000;
  const INLINE_REPLAY_LIMIT = 4_096;
  const COMPLETE_REPLAY_KEY = "yt-sr-auto-replay-201";
  const YOUTUBE_PAUSE_KEY = "yt-sr-hybrid-yt-pause-2";
  const PROBE_ACCEPT = "text/xml, application/xml;q=0.9, */*;q=0.5";
  const MAX_REPLAY_SOURCE_REQUESTS = 2;
  const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
  const CACHE_LIMIT = 180_000;
  const MAX_BODY = 10_485_760;
  const GOOGLE_PAUSE_KEY = "yt-sr-flow-google-pause-1";
  const DEFAULT_GOOGLE_PAUSE_MS = 60_000;
  const LONG_POST_LIMIT = 24;
  const LONG_GET_LIMIT = 8;
  const LONG_GET_WORKERS = 2;
  const LONG_WORKERS = 4;
  // The iPad player abandons a caption request after about 9 s.
  const RUN_LIMIT = 7_800;
  const POLL_MS = 250;
  // Longer than any run can own a marker. Afterwards its script was killed.
  const WORK_LEASE = 9_000;
  const RUN_STARTED = Date.now();
  const MICROSOFT = "https://edge.microsoft.com/translate/translatetext?isEnterpriseClient=false";
  const MICROSOFT_PAUSE_KEY = "yt-sr-auto-ms-pause-1";
  const MICROSOFT_BATCH_CHARS = 6_000;
  const MICROSOFT_BATCH_ITEMS = 150;
  const MICROSOFT_POST_LIMIT = 36;
  const MICROSOFT_WORKERS = 6;
  const SLOW_REPEAT_LIMIT = 2;
  const SINGLE_CUE_LIMIT = 3;
  const INDIVIDUAL_LIMIT = 8;
  const PLAYABLE_COVERAGE = 0.99;
  const GOOGLE = "https://translate.googleapis.com/translate_a/single?client=gtx&dt=t";
  const REDIRECT_HEADERS = { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" };
  const simplifyText = typeof simplifyCaptionText === "function" ? simplifyCaptionText : null;
  const renderProfile = simplifyText ? "hant-to-hans" : "original";
  let ended = false;

  function complete(value) {
    if (ended) return;
    ended = true;
    $done(value);
  }

  function log(text) {
    console.log("[YT Auto 2.1.3] " + text);
  }

  function fingerprint(value) {
    let hash = 0xcbf29ce484222325n;
    for (let index = 0; index < value.length; index++) {
      hash = BigInt.asUintN(64, (hash ^ BigInt(value.charCodeAt(index))) * 0x100000001b3n);
    }
    return hash.toString(36);
  }

  function parseRequest(request) {
    if (!request || (request.method && request.method !== "GET")) return null;
    const url = /^(https:\/\/www\.youtube\.com\/api\/timedtext)\?([^#\r\n]+)$/.exec(request.url);
    if (!url || url[0].length > 24_000) return null;
    const fields = new Map();
    const clean = [];
    let position, encodedTarget;
    for (const part of url[2].split("&")) {
      const equalsAt = part.indexOf("=");
      const key = equalsAt < 0 ? part : part.slice(0, equalsAt);
      if (key === "tlang") {
        position = clean.length;
        encodedTarget = part.slice(equalsAt + 1);
      }
      if (key !== "tlang" && key !== PARAM) clean.push(part);
      if (!["v", "lang", "tlang", "format", "fmt", "kind", PARAM].includes(key)) continue;
      if (fields.has(key)) return null;
      fields.set(key, decodeURIComponent(equalsAt < 0 ? "" : part.slice(equalsAt + 1)));
    }
    const format = fields.get("fmt") || fields.get("format") || "srv3";
    if (format !== "srv3" || !clean.length) return null;
    const lang = fields.get("lang") || "auto";
    const target = fields.get("tlang");
    const languageCode = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i;
    if (target !== undefined && !languageCode.test(target)) return null;
    return {
      clean: url[1] + "?" + clean.join("&"), source: languageCode.test(lang) ? lang : "auto", target,
      token: fields.get(PARAM), video: fields.get("v"), asr: fields.get("kind") === "asr",
      position, encodedTarget
    };
  }

  function readStore(key) {
    try {
      const raw = $persistentStore.read(key);
      return typeof raw === "string" && raw.length <= CACHE_LIMIT ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeStore(key, value) {
    try {
      const raw = JSON.stringify(value);
      if (raw.length > CACHE_LIMIT) return false;
      const result = $persistentStore.write(raw, key);
      return result === true || (result !== false && $persistentStore.read(key) === raw);
    } catch (_) {
      return false;
    }
  }

  function slotKey(slot) {
    return "yt-sr-auto-intent-201-" + slot;
  }

  function readIntent(token, clean) {
    const match = /^(\d{1,2})\.[a-z0-9]{12,36}$/.exec(token || "");
    if (!match || Number(match[1]) >= SLOT_COUNT) return null;
    const key = slotKey(Number(match[1]));
    const state = readStore(key);
    if (!state || (state.token !== token && !state.prior?.includes(token)) ||
        state.renderProfile !== renderProfile || !(state.expires > Date.now()) ||
        state.sourceKey !== fingerprint(clean)) return null;
    return { key, state };
  }

  function ownsIntent({ key, state }) {
    const current = readStore(key);
    return current?.token === state.token && current.owner === state.owner && current.phase === state.phase && current.expires > Date.now();
  }

  function leaseExpired({ state }) {
    return ["working", "replaying"].includes(state.phase) && !(state.workingUntil > Date.now());
  }

  function claimIntent({ key, state }, phase, changes = {}) {
    const current = readStore(key);
    if (current?.token !== state.token || current.phase !== state.phase || current.owner !== state.owner ||
        !(current.expires > Date.now())) return null;
    const claimed = { key, state: { ...current, ...changes, phase, workingUntil: Date.now() + WORK_LEASE, owner: Math.random().toString(36).slice(2) } };
    if (!writeStore(key, claimed.state) || !ownsIntent(claimed)) return null;
    return claimed;
  }

  function allocateIntent(request) {
    const first = Math.floor(Math.random() * SLOT_COUNT);
    const now = Date.now();
    for (let offset = 0; offset < SLOT_COUNT; offset++) {
      const slot = (first + offset) % SLOT_COUNT;
      const key = slotKey(slot);
      if (readStore(key)?.expires > now) continue;
      const token = slot + "." + now.toString(36) + Math.random().toString(36).slice(2) +
        Math.random().toString(36).slice(2, 9);
      const state = {
        token, phase: "redirect", expires: now + INTENT_TTL, started: now, reloads: 0,
        sourceKey: fingerprint(request.clean), source: request.source, target: request.target, renderProfile,
        position: request.position, encodedTarget: request.encodedTarget
      };
      if (writeStore(key, state)) return state;
    }
    return null;
  }

  function redirectUrl(clean, token) {
    return clean + "&" + PARAM + "=" + token;
  }

  function redirect(location) {
    return { status: 302, headers: { ...REDIRECT_HEADERS, Location: location }, body: "" };
  }

  // A chain owns one slot. Only the latest marker can claim work. Retries of
  // previous hops go to that marker, or directly replay the final response.
  function scheduleNext(intent, checkpoint) {
    const { key, state } = intent;
    const reloads = state.reloads + 1;
    const token = state.token.split(".")[0] + "." + Date.now().toString(36) +
      Math.random().toString(36).slice(2, 13) + Math.random().toString(36).slice(2, 9) + reloads;
    const prior = [...(state.prior || []), state.token];
    const next = { ...state, token, prior, reloads, checkpoint, phase: "redirect", owner: undefined };
    if (!ownsIntent(intent) || prior.includes(token) || !writeStore(key, next)) return null;
    const stored = readStore(key);
    return stored?.token === token && stored.phase === "redirect" ? token : null;
  }

  function stopChain(intent, reason, paused = false) {
    const { checkpoint, reloads } = intent.state;
    const { ready, total } = checkpoint;
    log(`result=preparing round=${reloads + 1} stop=${reason} ready=${ready}/${total}`);
    return finishIntent(intent, progressResponse(ready, total, paused, "preparing", true));
  }

  function headerValue(headers, name) {
    const key = Object.keys(headers || {}).find(key => key.toLowerCase() === name.toLowerCase());
    return key && headers[key];
  }

  function fetchSource(url, official = false) {
    const headers = { "Accept-Encoding": "identity" };
    for (const [key, value] of Object.entries($request.headers || {})) {
      if (["user-agent", "accept", "accept-language", "origin"].includes(key.toLowerCase())) headers[key] = value;
    }

    if (official) {
      for (const name of Object.keys(headers)) if (name.toLowerCase() === "accept") delete headers[name];
      headers.Accept = PROBE_ACCEPT;
    }
    const timeout = official ? 2 : 3;
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve({ status: 504, headers: {}, body: "" }), timeout * 1000);
      try {
        $httpClient.get({ url, headers, policy: "DIRECT", timeout }, (error, response, body) => {
          clearTimeout(timer);
          const status = responseStatus(response);
          resolve({ status: status && (!error || status >= 400) ? status : 502, headers: response?.headers || {}, body: typeof body === "string" ? body : "" });
        });
      } catch (_) {
        clearTimeout(timer);
        resolve({ status: 502, headers: {}, body: "" });
      }
    });
  }

  // Reinsert the original encoded field at its original position. Never persist
  // the signed URL. A short lease bounds nested probes even if headers are lost.
  async function fetchOfficial(request, state) {
    const skip = reason => ({ status: 0, reason });
    if (!simplifiedTarget(state.target) || /^zh(?:-|$)/i.test(state.source)) return skip("off");
    if (state.reloads) return skip("reload");
    if (readStore(YOUTUBE_PAUSE_KEY)?.until > Date.now()) return skip("paused");
    const key = "yt-sr-hybrid-lease-" + (parseInt(state.sourceKey.slice(-1), 36) % 16);
    if (readStore(key)?.until > Date.now()) return skip("busy");
    const split = request.clean.indexOf("?") + 1;
    const parts = request.clean.slice(split).split("&");
    if (!Number.isInteger(state.position) || state.position < 0 || state.position > parts.length ||
        !/^[a-z0-9%-]+$/i.test(state.encodedTarget) || decodeURIComponent(state.encodedTarget) !== state.target) return skip("invalid");
    parts.splice(state.position, 0, "tlang=" + state.encodedTarget);
    if (!writeStore(key, { until: Date.now() + 2500, token: state.token })) return skip("busy");
    try {
      const result = await fetchSource(request.clean.slice(0, split) + parts.join("&"), true);
      const retry = retryAfter(result.headers);
      if (result.status === 429 || result.status === 403 || (result.status === 503 && retry)) {
        const until = Math.max(Number(readStore(YOUTUBE_PAUSE_KEY)?.until) || 0, retry || Date.now() + 60000);
        writeStore(YOUTUBE_PAUSE_KEY, { until });
      }
      return result;
    } finally {
      if (readStore(key)?.token === state.token) writeStore(key, {});
    }
  }

  async function fetchPair(request, state) {
    const started = Date.now();
    const timed = result => ({ ...result, elapsed: Date.now() - started });
    const original = fetchSource(request.clean).then(result =>
      // One quick retry for a transient failure. Never retry a refusal or limit.
      result.status >= 500 && !retryAfter(result.headers) ? fetchSource(request.clean) : result).then(timed);
    const probe = fetchOfficial(request, state).catch(() => ({ status: 502 })).then(timed);
    const source = await original;
    // Start fallback promptly even if the translation endpoint hangs.
    const wait = Math.min(2000 - (Date.now() - started), Math.max(450, 1200 - (Date.now() - started)));
    let timer;
    const official = await Promise.race([probe, new Promise(resolve => {
      timer = setTimeout(() => resolve(timed({ status: 504, reason: "timeout" })), Math.max(0, wait));
    })]);
    clearTimeout(timer);
    return { source, official };
  }

  function rejectReplay() {
    log("replay=rejected");
    return complete({ response: { status: 410, headers: REDIRECT_HEADERS, body: "" } });
  }

  async function onRequest(request) {
    if (request.token !== undefined) {
      let saved = readIntent(request.token, request.clean);
      // The player retried while the first request is still working. Wait for
      // that result: a progress placeholder would become the final captions.
      while (saved && request.target === undefined && simplifiedTarget(saved.state.target) &&
          ["working", "replaying"].includes(saved.state.phase) && !leaseExpired(saved) && Date.now() - RUN_STARTED < RUN_LIMIT) {
        await new Promise(resolve => setTimeout(resolve, POLL_MS));
        saved = readIntent(request.token, request.clean);
      }
      if (!saved || request.target !== undefined) return rejectReplay();
      const abandoned = saved.state.phase === "working" && leaseExpired(saved);
      if (abandoned) log("replay=takeover");
      if (saved.state.phase !== "redirect" && !abandoned) return replayIntent(request, saved);
      const simplified = simplifiedTarget(saved.state.target);
      if (saved.state.token !== request.token) {
        log(`replay=forward next=${saved.state.reloads + 1}`);
        return complete({ response: redirect(redirectUrl(request.clean, saved.state.token)) });
      }
      const intent = claimIntent(saved, "working");
      if (!intent) return pendingReply(undefined, simplified);
      const { state } = intent;
      if (simplified) log(`round=${state.reloads + 1} start=1 previous=${state.checkpoint?.translated || 0}`);
      const { source, official } = await fetchPair(request, intent.state);
      if (!ownsIntent(intent)) return pendingReply(undefined, simplified);
      const pause = Math.max(0, Math.ceil(((readStore(YOUTUBE_PAUSE_KEY)?.until || 0) - Date.now()) / 1000));
      log(`source=${source.status} official=${official.status} probe=${official.reason || "sent"} yt_pause_s=${pause} ` +
        `source_ms=${source.elapsed} official_ms=${official.elapsed}`);
      try {
        await onSourceResponse(request, intent, source, official);
      } catch (_) {
        if (state.checkpoint) return stopChain(intent, "prepare_error");
        log("result=prepare_error");
        finishIntent(intent, progressResponse(undefined, undefined, false, "prepare_error", simplified));
      }
      return;
    }
    if (!request.target) return complete({});
    if (headerValue($request.headers, "accept") === PROBE_ACCEPT) return complete({});

    const intent = allocateIntent(request);
    if (!intent) return complete({});
    log("request=redirect");
    return complete({ response: redirect(redirectUrl(request.clean, intent.token)) });
  }

  function responseStatus(response) {
    const match = /(?:^|\s)([1-5]\d\d)(?:\s|$)/.exec(String(response?.statusCode || response?.status || ""));
    return match ? Number(match[1]) : 0;
  }

  function simplifiedTarget(target) {
    return !!simplifyText && /^zh-(?:hant(?:-[a-z0-9]{2,8})*|tw)$/i.test(target);
  }

  function readOptions(target) {
    const values = typeof $argument === "string" ? Object.fromEntries($argument.split("&").map(pair => pair.split("="))) : {};
    const simplified = simplifiedTarget(target);
    return {
      mode: !simplified && ["dual", "reverse"].includes(values.mode) ? values.mode : "single",
      diagnostics: values.debug !== "off", simplified
    };
  }

  function replySnapshot({ response }) {
    const headers = { "Cache-Control": "no-store" };
    for (const name of ["Content-Type", "X-YT-Surge-Flow", "Access-Control-Allow-Origin"]) {
      const value = headerValue(response.headers, name);
      if (value !== undefined) headers[name] = value;
    }
    return { status: response.status, headers, body: response.body };
  }

  function finishIntent(intent, reply, summary = {}) {
    if (ownsIntent(intent)) {
      const { key, state } = intent;
      const expires = Math.min(state.expires, Date.now() + REPLAY_TTL);
      const snapshot = replySnapshot(reply);
      const receipt = snapshot.body.length <= INLINE_REPLAY_LIMIT ? { inline: snapshot } : summary;
      if (!receipt.inline && (summary.full || summary.playablePartial) && snapshot.body.length <= CACHE_LIMIT - 512) {
        writeStore(COMPLETE_REPLAY_KEY, { token: state.token, sourceKey: state.sourceKey, expires, response: snapshot });
      }
      writeStore(key, { ...state, phase: "finished", owner: undefined, expires, receipt });
    }
    return complete(reply);
  }

  function pendingReply(summary, simplified) {
    log("replay=working");
    return complete(progressResponse(summary?.ready, summary?.full ? 0 : summary?.total, false, "preparing", simplified));
  }

  async function replayIntent(request, intent) {
    const { state } = intent;
    const simplified = simplifiedTarget(state.target);
    const receipt = state.receipt || state.checkpoint || {};
    if (state.phase !== "finished" && !(state.phase === "replaying" && leaseExpired(intent))) return pendingReply(receipt, simplified);
    if (receipt.inline) {
      log("replay=inline");
      return complete({ response: receipt.inline });
    }
    if (!receipt.full && !receipt.playablePartial) {
      return complete(progressResponse(receipt.ready, receipt.total, false, "preparing", simplified));
    }

    const stored = readStore(COMPLETE_REPLAY_KEY);
    if (stored?.token === state.token && stored.sourceKey === state.sourceKey && stored.expires > Date.now()) {
      log(receipt.playablePartial ? "replay=partial_body" : "replay=complete_body");
      return complete({ response: stored.response });
    }
    const replays = state.replays || 0;
    if (replays >= MAX_REPLAY_SOURCE_REQUESTS) return complete(progressResponse(undefined, undefined, false, "preparing", simplified));
    const claimed = claimIntent(intent, "replaying", { replays: replays + 1 });
    if (!claimed) return pendingReply(receipt, simplified);
    try {
      const source = await fetchSource(request.clean);
      const track = source.status === 200 ? parseTrack(source.body, request, receipt.fromSource) : null;
      if (track?.cues.length && (!receipt.stamp || receipt.stamp === trackStamp(track))) {
        const saved = receipt.fromSource ? null : combinedCache(captionCache(request, state));
        if (receipt.options.simplified && saved) alignOfficial(track, null, saved);
        const translations = new Map();
        for (const cue of track.cues) {
          if (translations.has(cue.text)) continue;
          const value = receipt.fromSource ? cue.text : cue.local || checkedCache(cue.text, saved, receipt.options.simplified);
          if (value) translations.set(cue.text, value);
        }
        const paragraphs = [...track.paragraphs.values()].filter(paragraph => paragraph.items.length);
        const ready = paragraphs.filter(p => p.items.every(item => translations.has(item.text))).length;
        const translated = track.cues.filter(cue => translations.has(cue.text)).length;
        const full = translated === track.cues.length;
        if (paragraphs.length === receipt.total && ready >= receipt.ready && (full || receipt.playablePartial)) {
          log(full ? "replay=complete_cache" : "replay=partial_cache");
          const tag = `${full ? "translated" : "partial"}; long=${receipt.long}; cues=${ready}/${paragraphs.length}`;
          const summary = { ...receipt, full, playablePartial: !full, ready };
          return finishIntent(claimed, sourceResponse(source, render(track, translations, receipt.options, "", partialNotice(ready, paragraphs.length)), tag), summary);
        }
      }
    } catch (_) {
      log("replay=source_error");
    }
    if (ownsIntent(claimed)) writeStore(claimed.key, { ...claimed.state, owner: undefined, phase: "finished" });
    log("replay=complete_unavailable");
    return complete(progressResponse(undefined, undefined, false, "preparing", simplified));
  }

  function xmlText(markup) {
    const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
    return markup.replace(/<br\s*\/?\s*>/gi, "\n").replace(/<[^>]+>/g, "")
      .replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (value, token) => {
        if (token[0] !== "#") return named[token] ?? value;
        const hex = token[1].toLowerCase() === "x";
        const code = parseInt(token.slice(hex ? 2 : 1), hex ? 16 : 10);
        return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : "";
      });
  }

  function cleanText(text) {
    return text.replace(/^\s*(?:>>|<<|＞＞|＜＜|》》|《《)\s*/gm, "").trim();
  }

  function escapeText(text) {
    return text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r\n?|\n/g, "&#x000A;");
  }

  function attribute(text, name) {
    const match = new RegExp("\\s" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')").exec(text);
    return match && (match[1] ?? match[2]);
  }

  function setAttributes(attrs, values) {
    for (const [key, value] of Object.entries(values)) {
      const pattern = new RegExp("\\s+" + key + "\\s*=\\s*(?:\"[^\"]*\"|'[^']*')");
      attrs = attrs.replace(pattern, "") + ` ${key}="${value}"`;
    }
    return attrs;
  }

  function width(text) {
    let result = 0;
    for (const char of text) result += char.codePointAt(0) > 255 ? 2 : 1;
    return result;
  }

  function wordCount(text) {
    return text.trim().split(/\s+/).filter(Boolean).length;
  }

  function sentenceEnded(text) {
    return /[.!?。！？;；:：]\s*$/.test(text);
  }

  function cueItems(attrs, body, asr) {
    const t = Number(attribute(attrs, "t") || 0);
    const d = Number(attribute(attrs, "d") || 0);
    const text = cleanText(xmlText(body));
    if (!text) return [];
    const whole = [{ attrs, t, d, text }];
    if (!asr || !Number.isFinite(t) || !(d > 0)) return whole;

    const spans = Array.from(body.matchAll(/<s\b([^>]*)>([\s\S]*?)<\/s>/g), match =>
      ({ time: Number(attribute(match[1], "t") || 0), text: xmlText(match[2]) })).filter(span => span.text.trim());
    if (spans.length < 2 || spans.some((span, index) => !Number.isFinite(span.time) || span.time >= d ||
        (index > 0 && span.time < spans[index - 1].time))) return whole;

    let buffer = "";
    let start = spans[0].time;
    const split = [];
    function append(end) {
      const duration = Math.max(1, end - start);
      split.push({ attrs: setAttributes(attrs, { t: t + start, d: duration }), t: t + start, d: duration, text: cleanText(buffer) });
    }
    for (const span of spans) {
      if (buffer && span.time > start && (width(buffer + span.text) > 92 || wordCount(buffer) >= 16 ||
          (width(buffer) >= 24 && sentenceEnded(buffer)))) {
        append(span.time);
        start = span.time;
        buffer = "";
      }
      buffer += span.text;
    }
    if (!split.length) return whole;
    append(d);
    return split.filter(item => item.text);
  }

  function adjustAsrItems(items) {
    const original = items.map(item => item.text);
    for (const item of items) item.original = item.text;
    for (let index = 0; index < items.length; index++) {
      const item = items[index];
      const next = items[index + 1];
      if (next && next.t > item.t && item.t + item.d > next.t) {
        item.d = next.t - item.t;
        item.attrs = setAttributes(item.attrs, { d: item.d });
      }
      if (/^\[[^\]]+\]$/.test(item.text) || (width(item.text) > 14 && wordCount(item.text) > 2 && item.d > 1200)) continue;
      const before = original[index - 1];
      const after = original[index + 1];
      const context = before && !sentenceEnded(before) ? before + " " + item.text :
        after && !sentenceEnded(item.text) ? item.text + " " + after : "";
      if (context && width(context) <= 92 && wordCount(context) <= 16) item.text = context;
    }
  }

  function parseTrack(body, request, preserveCues = false) {
    if (typeof body !== "string" || body.length > MAX_BODY || body.includes("<!")) return null;
    const xml = /^(\s*(?:<\?xml\s[^?]*\?>\s*)?<timedtext\b[^>]*>[\s\S]*?<body\b[^>]*>)([\s\S]*)(<\/body>\s*<\/timedtext>\s*)$/.exec(body);
    if (!xml) return null;
    const regex = /<p(?=[\s\/>])((?:[^"'<>]|"[^"]*"|'[^']*')*?)(?:\/>|>([\s\S]*?)<\/p\s*>)/g;
    const asr = !preserveCues && (request.asr || /<w\b[^>]*\bwp=/.test(xml[2]) || /<s\b[^>]*\st=/.test(xml[2]));
    const paragraphs = new Map();
    const cues = [];
    for (const match of xml[2].matchAll(regex)) {
      const inner = match[2] || "";
      if (/<p(?=[\s\/>])/.test(inner)) return null;
      const items = cueItems(match[1], inner, asr);
      paragraphs.set(match.index, { items, attrs: match[1], spacer: asr && attribute(match[1], "a") === "1" && !items.length });
      cues.push(...items);
    }
    if (asr) adjustAsrItems(cues);
    return { xml, regex, asr, paragraphs, cues };
  }

  function usableChinese(source, text) {
    if (typeof text !== "string" || !text.trim()) return false;
    // Japanese contains Han characters too. Reject an echo or a mostly
    // untranslated line, but allow a Japanese title inside a Chinese sentence.
    const kana = (text.match(/[\u3041-\u3096\u30a1-\u30fa]/g) || []).length;
    if (kana && (text.trim() === source.trim() || kana > (text.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length)) return false;
    // "还有 ich glaube das ist ...": a sentence that was only partly translated.
    if (/[\u3400-\u9fff\uf900-\ufaff]/.test(text)) return !/(?:^|[^\p{L}])\p{Ll}[\p{L}'’]*(?:\s+\p{Ll}[\p{L}'’]*){3}/u.test(text);
    // Numbers, punctuation and short names ("GPT-5", "iPhone 17 Pro") can
    // legitimately be identical in both languages.
    const plain = value => value.toLowerCase().replace(/[\s\p{P}]+/gu, "");
    if (!/\p{L}/u.test(source)) return text.trim() === source.trim() || (!!plain(source) && plain(text) === plain(source));
    const words = source.trim().split(/\s+/);
    return words.length <= 4 && words.every(word => /[\p{Lu}\d]/u.test(word)) && plain(text) === plain(source);
  }

  function timeRange(times) {
    return times.length ? Math.min(...times) + "-" + Math.max(...times) : "none";
  }

  function partialNotice(ready, total, paused = false) {
    return ready < total && ready / total < PLAYABLE_COVERAGE ? `〔已译 ${ready}/${total}，${paused ? "翻译限流，请稍后重开字幕" : "重开字幕可续译"}〕` : "";
  }

  function checkedCache(text, saved, simplified) {
    const value = saved.get(fingerprint(text));
    return !simplified || usableChinese(text, value) ? value : null;
  }

  // Re-fetch only the clean source on subsequent hops. Reject truncated or
  // changed content even when the video and number of paragraphs match.
  function trackStamp(track) {
    return fingerprint(JSON.stringify([...track.paragraphs.values()].filter(p => p.items.length).map(p =>
      [attribute(p.attrs, "t"), attribute(p.attrs, "d"), p.items.map(c => [c.t, c.d, c.text])])));
  }

  function timeIndex(track) {
    const map = new Map();
    for (const p of track.paragraphs.values()) {
      if (!p.items.length) continue;
      const start = attribute(p.attrs, "t");
      const length = attribute(p.attrs, "d");
      if (!/^\d+$/.test(start) || !/^\d+$/.test(length) ||
          !Number.isSafeInteger(+start) || !Number.isSafeInteger(+length) || +length < 1) continue;
      p.t = +start;
      p.d = +length;
      map.set(p.t, map.has(p.t) ? null : p);
    }
    return map;
  }

  // Match the original, unsplit <p> windows before ASR overlap correction.
  // An official phrase belongs to a particular time, not every repetition of
  // the same English text. Store it separately from text-only Google entries.
  function alignOfficial(track, candidate, saved) {
    const reference = timeIndex(track);
    const other = candidate ? timeIndex(candidate) : new Map();
    const paragraphs = [...track.paragraphs.values()].filter(p => p.items.length);
    const cues = [];
    let aligned = 0;
    for (let i = 0; i < paragraphs.length; i++) {
      const p = paragraphs[i];
      if (reference.get(p.t) === p) {
        const match = other.get(p.t);
        const original = p.items.map(item => item.text).join(" ");
        const key = "\0yt:" + p.t + "/" + p.d + "\0" + original;
        const proposed = match?.d === p.d ? match.items[0].text : null;
        const live = usableChinese(original, proposed);
        const local = live ? proposed : saved.get(fingerprint(key));
        if (usableChinese(original, local)) {
          const next = paragraphs[i + 1]?.t;
          const d = track.asr && next > p.t ? Math.min(p.d, next - p.t) : p.d;
          const attrs = d === p.d ? p.attrs : setAttributes(p.attrs, { d });
          p.items = [{ attrs, t: p.t, d, text: key, local, live }];
          if (live) aligned++;
        }
      }
      cues.push(...p.items);
    }
    track.cues = cues;
    return aligned;
  }

  function centered(tag, attrs) {
    const changes = { ws: { ju: 2 }, wp: { ap: 7, ah: 50, av: 100, rc: 2, cc: 80 }, w: { wp: 1, ws: 1 } };
    return attribute(attrs, "id") === "1" ? "<" + tag + setAttributes(attrs, changes[tag]) + "/>" : "<" + tag + attrs + "/>";
  }

  function render(track, translations, options, diagnostic, notice = "") {
    let body = track.xml[2].replace(track.regex, (original, attrs, inner, index) => {
      const match = track.paragraphs.get(index);
      if (!match || !match.items.length) return match?.spacer ? "" : original;
      const pieces = [];
      for (const item of match.items) {
        const translated = diagnostic || translations.get(item.text);
        // Never leave a silent hole: an untranslated line keeps its source text.
        if (!translated && !options.simplified) continue;
        let text = !translated ? item.original || item.text : options.simplified ? simplifyText(translated) : translated;
        if (notice) {
          text = notice + "\n" + text;
          notice = "";
        }
        if (!diagnostic && options.mode === "dual") text = item.text + "\n" + text;
        if (!diagnostic && options.mode === "reverse") text = text + "\n" + item.text;
        pieces.push('<p' + item.attrs + '><s ac="0">' + escapeText(text) + '</s></p>');
      }
      if (!pieces.length && !options.simplified) return original;
      return pieces.join("");
    });
    let prefix = track.xml[1];
    if (track.asr) {
      prefix = prefix.replace(/<(ws|wp)(\s[^<>]*?)\/>/g, (_, tag, attrs) => centered(tag, attrs));
      body = body.replace(/<(w)(\s[^<>]*?)\/>/g, (_, tag, attrs) => centered(tag, attrs));
    }
    return prefix + body + track.xml[3];
  }

  function captionCache(request, intent) {
    const video = /^[a-z0-9_-]{11}$/i.test(request.video || "") ? request.video : intent.sourceKey;
    const track = fingerprint([video, intent.source, intent.target].join("\n"));
    const slot = parseInt(track.slice(-1), 36) % 4;
    return { track, key: "yt-sr-auto-cache-211-" + slot, slot, isolated: simplifiedTarget(intent.target) };
  }

  function cacheTracks(cache) {
    const data = readStore(cache.key);
    return Array.isArray(data?.tracks) ? data.tracks.filter(track => typeof track?.track === "string" &&
      track.expires > Date.now() && Array.isArray(track.lines)) : [];
  }

  function cacheEntries(cache, records = cacheTracks(cache)) {
    const match = records.find(record => record.track === cache.track);
    return new Map(match ? match.lines.filter(entry => Array.isArray(entry) &&
      typeof entry[0] === "string" && typeof entry[1] === "string") : []);
  }

  function combinedCache(cache, records) {
    if (cache.isolated) return cacheEntries(cache, records);
    const entries = cacheEntries({ key: "yt-sr-flow-cache-1-" + cache.slot, track: cache.track });
    for (const [key, value] of cacheEntries({ key: "yt-sr-hybrid-cache-2-" + cache.slot, track: cache.track })) entries.set(key, value);
    for (const [key, value] of cacheEntries(cache, records)) entries.set(key, value);
    return entries;
  }

  function cacheConfirmed(cache, translations, fingerprints) {
    const stored = cacheEntries(cache);
    for (const [text, value] of translations) if (stored.get(fingerprints.get(text)) !== value) return false;
    return true;
  }

  function saveCache(cache, translations, fingerprints, postSize) {
    const records = cacheTracks(cache);
    const previousSize = records.find(record => record.track === cache.track)?.postSize;
    const lines = new Map();
    for (const [text, value] of translations) lines.set(fingerprints.get(text), value);
    for (const [key, value] of cacheEntries(cache, records)) if (!lines.has(key)) lines.set(key, value);
    const entries = [];
    let available = CACHE_LIMIT - 160;
    for (const [key, text] of lines) {
      const entry = [key, text];
      const cost = JSON.stringify(entry).length + 1;
      if (cost > available) continue;
      available -= cost;
      entries.push(entry);
    }
    const tracks = [{ track: cache.track, expires: Date.now() + CACHE_TTL, lines: entries, postSize: postSize ?? previousSize }];
    for (const previous of records) {
      if (previous.track === cache.track || tracks.length >= 3) continue;
      const cost = JSON.stringify(previous).length + 1;
      if (cost > available) continue;
      tracks.push(previous);
      available -= cost;
    }
    return writeStore(cache.key, { tracks });
  }

  function translationLanguage(code) {
    if (/^zh-(?:hant(?:-.+)?|tw|hk|mo)$/i.test(code)) return "zh-TW";
    if (/^zh(?:-(?:hans(?:-.+)?|cn|sg))?$/i.test(code)) return "zh-CN";
    return code;
  }

  function markTranslation(items) {
    return items.map(item => `〔${item.id}〕${item.text.replace(/\s+/g, " ")}`).join("\n");
  }

  function batchBySize(items, limit, maxBatches, excluded) {
    const batches = [];
    let batch = [];
    let size = 0;
    for (const item of items) {
      if (/[〔【［\[]\s*\d+\s*[〕】］\]]/.test(item.text)) {
        if (excluded) excluded.push(item);
        continue;
      }
      let length;
      try {
        length = encodeURIComponent(markTranslation([item])).length + 3;
      } catch (_) {
        continue;
      }
      if (length > limit) {
        if (excluded) excluded.push(item);
        continue;
      }
      if (size + length > limit) {
        batches.push(batch);
        if (batches.length >= maxBatches) return batches;
        size = 0;
        batch = [];
      }
      batch.push(item);
      size += length;
    }
    if (batch.length) batches.push(batch);
    return batches;
  }

  function extractTranslations(body, items, { strict = false, unmarked = false } = {}) {
    if (typeof body !== "string" || !body.trim()) return { kind: "empty" };
    try {
      const rows = JSON.parse(body)[0];
      if (!Array.isArray(rows)) return { kind: "parse" };
      const combined = rows.map(row => typeof row?.[0] === "string" ? row[0] : "").join("");
      if (unmarked) {
        const translated = cleanText(combined);
        if (!translated) return { kind: "empty" };
        const comparable = text => cleanText(text).replace(/\s+/g, " ").toLowerCase();
        if (/[a-z]/i.test(translated) && comparable(translated) === comparable(items[0].text) &&
            !usableChinese(items[0].text, translated)) {
          return { kind: "unchanged" };
        }
        return { kind: "ok", result: new Map([[items[0].text, translated]]) };
      }
      const markers = Array.from(combined.matchAll(/[〔【［\[]\s*(\d+)\s*[〕】］\]]/g));
      const expected = new Map(items.map((item, index) => [item.id, index]));
      const order = markers.map(hit => expected.get(Number(hit[1])));
      if (strict && order.some((position, index) => position === undefined || (index > 0 && order[index - 1] >= position))) {
        return { kind: "markers" };
      }
      const result = new Map();
      for (let index = 0; index < markers.length; index++) {
        const hit = markers[index];
        const position = order[index];
        if (position === undefined) continue;
        if (strict && position !== items.length - 1 && order[index + 1] !== position + 1) continue;
        const translated = cleanText(combined.slice(hit.index + hit[0].length, markers[index + 1]?.index));
        if (translated) result.set(items[position].text, translated);
      }
      if (!result.size) return { kind: "markers" };
      return { kind: result.size === items.length ? "ok" : "partial", result };
    } catch (_) {
      return { kind: "parse" };
    }
  }

  function retryAfter(headers) {
    const value = String(headerValue(headers, "Retry-After") || "").trim();
    if (!value) return 0;
    const until = /^\d+$/.test(value) ? Date.now() + Number(value) * 1000 : Date.parse(value);
    return Number.isFinite(until) && until > Date.now() ? until : 0;
  }

  function googleRequest(method, options, items, deadline, parsing) {
    return new Promise(resolve => {
      const time = Math.min(4_000, deadline - Date.now());
      if (time <= 0) return resolve({ kind: "timeout" });
      const timer = setTimeout(() => resolve({ kind: "timeout" }), time);
      try {
        $httpClient[method]({ policy: "DIRECT", timeout: Math.ceil(time / 1_000), ...options }, (error, response, body) => {
          clearTimeout(timer);
          const status = responseStatus(response);
          const location = String(headerValue(response?.headers, "location") || "");
          const pause = retryAfter(response?.headers);
          if (/google\.[^/]+\/sorry/i.test(location)) return resolve({ kind: "sorry", pause });
          if (status >= 300 && status < 400) return resolve({ kind: "redirect", pause });
          if (status === 429 || status === 403 || (status === 200 && /^\s*</.test(body || ""))) return resolve({ kind: "blocked", pause });
          if (status === 503 && pause) return resolve({ kind: "blocked", pause });
          if (error) return resolve({ kind: /time[\s-]*out|timed[\s-]*out/i.test(String(error)) ? "timeout" : "network" });
          if (status === 413 || status === 414) return resolve({ kind: "size" });
          if ([405, 415, 501].includes(status)) return resolve({ kind: "method" });
          if ([408, 500, 502, 503, 504].includes(status)) return resolve({ kind: "server" });
          if (status !== 200) return resolve({ kind: "http" });
          resolve(extractTranslations(body, items, parsing));
        });
      } catch (_) {
        clearTimeout(timer);
        resolve({ kind: "network" });
      }
    });
  }

  function backupRequest(method, options, time) {
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve({ status: 0, kind: "timeout" }), time);
      try {
        $httpClient[method]({ policy: "DIRECT", timeout: Math.ceil(time / 1_000), ...options }, (error, response, body) => {
          clearTimeout(timer);
          const status = responseStatus(response);
          const kind = /time[\s-]*out|timed[\s-]*out/i.test(String(error)) ? "timeout" : "network";
          resolve(status && (!error || status >= 400) ? { status, headers: response?.headers, body } : { status: 0, kind });
        });
      } catch (_) {
        clearTimeout(timer);
        resolve({ status: 0, kind: "network" });
      }
    });
  }

  function pauseBackup(result) {
    writeStore(MICROSOFT_PAUSE_KEY, { until: retryAfter(result?.headers) || Date.now() + DEFAULT_GOOGLE_PAUSE_MS });
  }

  // Microsoft takes and returns JSON arrays, so alignment needs no markers.
  // Work backwards: Google fills the track from the start at the same time.
  async function runBackup({ pending, active, deadline, accept, counts }) {
    const time = () => Math.min(5_000, deadline - Date.now());
    if (readStore(MICROSOFT_PAUSE_KEY)?.until > Date.now()) {
      counts.backupFailures.add("paused");
      return;
    }
    if (!active() || time() < 500) return;
    const batches = [];
    let size = Infinity;
    for (const item of pending().reverse()) {
      const text = item.text.replace(/\s+/g, " ");
      if (text.length > MICROSOFT_BATCH_CHARS) continue;
      if (size + text.length > MICROSOFT_BATCH_CHARS || batches[batches.length - 1].length >= MICROSOFT_BATCH_ITEMS) {
        batches.push([]);
        size = 0;
      }
      batches[batches.length - 1].push({ text: item.text, sent: text });
      size += text.length;
    }
    let stopped = false;
    let repeating = 0;
    const answerTimes = [];
    const running = () => !stopped && active() && time() >= 500;
    await eachConcurrent(batches.slice(0, MICROSOFT_POST_LIMIT), MICROSOFT_WORKERS, running, async batch => {
      const missing = new Set(pending().map(item => item.text));
      const items = batch.filter(item => missing.has(item.text));
      if (!items.length) return;
      async function send() {
        counts.backup++;
        const sent = Date.now();
        const reply = await backupRequest("post", {
          url: MICROSOFT + "&to=zh-Hans",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify(items.map(item => item.sent))
        }, time());
        counts.backupTimes.push(Date.now() - sent);
        if (reply.status === 200) answerTimes.push(Date.now() - sent);
        else counts.backupFailures.add(reply.status ? "http_" + reply.status : reply.kind);
        return reply;
      }
      const limited = reply => [401, 403, 404, 410, 429].includes(reply.status) ||
        (reply.status >= 300 && reply.status < 400) || (reply.status === 503 && retryAfter(reply.headers));
      const failed = reply => !limited(reply) && (!reply.status || reply.status === 408 || reply.status >= 500);
      // One slow reply can hold up the whole track. Repeat a request that is
      // far slower than its peers, or that failed, and use the first good reply.
      // When every request is slow the network is, so few repeats run at a time.
      const result = await new Promise(resolve => {
        const started = Date.now();
        let sent = 0, answered = 0, repeated = false, slow = false, timer;
        function done(reply) {
          clearTimeout(timer);
          if (slow) repeating--;
          slow = false;
          resolve(reply);
        }
        function launch() {
          sent++;
          send().then(reply => {
            answered++;
            if (!failed(reply)) return done(reply);
            if (!repeated && running()) {
              repeated = true;
              launch();
            }
            if (answered === sent) done(reply);
          });
        }
        function watch() {
          if (repeated || !running()) return;
          const times = answerTimes.slice().sort((x, y) => x - y);
          const patience = times.length ? Math.max(1_500, times[times.length >> 1] * 2.5) : 3_000;
          if (Date.now() - started >= patience && repeating < SLOW_REPEAT_LIMIT) {
            repeated = slow = true;
            repeating++;
            return launch();
          }
          timer = setTimeout(watch, POLL_MS);
        }
        launch();
        timer = setTimeout(watch, POLL_MS);
      });
      if (result.status !== 200) {
        // Only a refusal or a limit pauses the service. Another error loses one batch.
        if (limited(result)) {
          stopped = true;
          pauseBackup(result);
        }
        return;
      }
      try {
        const rows = JSON.parse(result.body);
        if (!Array.isArray(rows) || rows.length !== items.length) throw new Error("rows");
        accept(new Map(rows.map((row, index) => [items[index].text, cleanText(String(row?.translations?.[0]?.text || ""))])));
      } catch (_) {
        // An invalid reply leaves these lines pending.
        counts.backupFailures.add("parse");
      }
    });
  }

  async function eachConcurrent(items, limit, active, visit) {
    let index = 0;
    async function worker() {
      while (index < items.length && active()) await visit(items[index++]);
    }
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  }

  function splitBatch(items) {
    const middle = Math.ceil(items.length / 2);
    return [items.slice(0, middle), items.slice(middle)];
  }

  function useAllWorkers(batches) {
    while (batches.length < LONG_WORKERS) {
      let largest = 0;
      for (let i = 1; i < batches.length; i++) {
        if (batches[i].length > batches[largest].length) largest = i;
      }
      if (!batches[largest] || batches[largest].length < 2) break;
      batches.splice(largest, 1, ...splitBatch(batches[largest]));
    }
  }

  function recoverable(kind) {
    return ["timeout", "network", "server", "size", "parse", "markers", "empty", "partial", "unchanged"].includes(kind);
  }

  function isPlayablePartial(ready, total, translated, cues) {
    const missing = cues - translated;
    return missing > 0 && missing <= SINGLE_CUE_LIMIT &&
      ready / total >= PLAYABLE_COVERAGE && translated / cues >= PLAYABLE_COVERAGE;
  }

  function runLongJobs(batches, { active, translate, accept, url, deadline, counts, adaptive }) {
    const queue = batches.map(items => ({ items, method: "post", depth: 0, lastTry: false }));
    let running = 0;
    let runningGets = 0;
    let successfulLatency = 0;
    return new Promise(resolve => {
      function launch() {
        while (running < LONG_WORKERS && queue.length && active() && deadline - Date.now() >= 500) {
          const index = queue.findIndex(job => job.method === "post" ? counts.post < counts.maxPost :
            counts.get < counts.maxGet && runningGets < LONG_GET_WORKERS);
          if (index < 0) break;
          const [job] = queue.splice(index, 1);
          const missing = job.items.filter(item => !translate.has(item.text));
          if (!missing.length) continue;
          run(job, missing);
        }
        if (!running) resolve();
      }

      async function run(job, items) {
        running++;
        const post = job.method === "post";
        if (!post) runningGets++;
        counts[job.method]++;
        try {
          const query = "q=" + encodeURIComponent(markTranslation(items));
          const options = post ? { url, headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" }, body: query }
            : { url: url + "&" + query };
          const sent = Date.now();
          // Only reserve a recovery window if there is time for two normal
          // calls. First-wave and split jobs retain the original timeout.
          const reserve = Math.ceil(successfulLatency * 1.10) + 100;
          const canRecover = adaptive && post && job.depth === 0 && items.length > 1 &&
            successfulLatency > 0 && deadline - sent >= 2 * reserve;
          const due = canRecover ? deadline - reserve : deadline;
          const outcome = await googleRequest(job.method, options, items, due, { strict: true });
          counts.times.push(Date.now() - sent);
          if (post && outcome.kind === "ok") successfulLatency = Math.max(successfulLatency, Date.now() - sent);
          accept(outcome);
          if (!active() || !post) return;

          const pending = items.filter(item => !translate.has(item.text));
          if (!pending.length) return;
          // Google sometimes answers 200 with part of a batch still in English,
          // and repeats that for the same body. Smaller batches change the body.
          if (outcome.kind === "ok") outcome.kind = "unchanged";
          if (outcome.kind === "method") {
            const parts = batchBySize(pending, 5_000, LONG_GET_LIMIT);
            queue.unshift(...parts.map(part => ({ items: part, method: "get" })));
          } else if (recoverable(outcome.kind)) {
            if (pending.length > 1 && job.depth < 2) {
              counts.splits++;
              queue.unshift(...splitBatch(pending).map(part => ({ ...job, items: part, depth: job.depth + 1 })));
            } else if (pending.length === 1 && !job.lastTry && !["size", "markers"].includes(outcome.kind)) {
              counts.retries++;
              queue.push({ ...job, items: pending, lastTry: true });
            }
          }
        } catch (_) {
          accept({ kind: "network" });
        } finally {
          if (!post) runningGets--;
          running--;
          launch();
        }
      }

      launch();
    });
  }

  function progressResponse(ready, total, paused, tag = "preparing", simplified = false) {
    const hint = paused ? "翻譯服務暫時限流，請稍後再試。" :
      simplified ? "如未自動繼續，請關閉再開啟 CC。" : "請稍後重試。";
    const progress = total ? ` ${ready}/${total}` : "";
    const status = simplified ? "簡體字幕準備中" : "繁中字幕準備中";
    const text = `${status}${progress}\n${hint}`;
    const message = escapeText(simplified ? simplifyText(text) : text);
    const body = `<timedtext format="3"><head></head><body><p t="0" d="6500"><s ac="0">${message}</s></p></body></timedtext>`;
    return sourceResponse({ status: 200, headers: {} }, body, tag);
  }

  function sourceResponse(source, body = source.body, tag) {
    const headers = Object.fromEntries(Object.entries(source.headers).filter(([key]) =>
      !/^(?:content-length|content-encoding|transfer-encoding|connection|set-cookie|etag|digest|last-modified|cache-control)$/i.test(key) &&
      !(tag && /^content-type$/i.test(key)) && !key.startsWith(":")));
    headers["Cache-Control"] = "no-store";
    if (tag) {
      headers["Content-Type"] = "text/xml; charset=utf-8";
      headers["X-YT-Surge-Flow"] = tag;
    }
    return { response: { status: source.status, headers, body } };
  }

  function diagnosticText(failures) {
    const reasons = [
      ["sorry", "Google 翻译请求进入 Sorry 页面"], ["redirect", "Google 翻译请求被重定向"],
      ["blocked", "Google 翻译服务限制了此请求"], ["timeout", "Google 翻译请求超时"],
      ["network", "Google 翻译连接失败"], ["http", "Google 翻译返回 HTTP 错误"],
      ["parse", "Google 翻译响应解析失败"], ["markers", "译文缺少字幕编号"], ["empty", "Google 翻译返回空结果"]
    ];
    return "[YT Auto] " + (reasons.find(([key]) => failures.has(key))?.[1] || "暂时未取得译文");
  }

  async function onSourceResponse(request, intent, source, official) {
    const { key, state } = intent;
    const started = Date.now();
    const options = readOptions(state.target);
    const { simplified } = options;
    const previousRound = state.checkpoint;
    const round = state.reloads + 1;
    const sameLanguage = state.source.split("-")[0].toLowerCase() === state.target.split("-")[0].toLowerCase();
    const track = (!sameLanguage || simplified) && source.status === 200 ? parseTrack(source.body, request, sameLanguage) : null;
    if (!track?.cues.length) {
      if (previousRound) return stopChain(intent, "source_unavailable");
      log("result=source_unavailable cues=0");
      return finishIntent(intent, simplified ? progressResponse(undefined, undefined, false, "prepare_error", true) : sourceResponse(source));
    }

    const longTrack = source.body.length >= 240_000 || track.cues.length >= 900 ||
      /chunked/i.test(headerValue(source.headers, "Transfer-Encoding") || "");
    const budget = longTrack ? 7_000 : 7_500;
    const deadline = simplified ? Math.min(started + budget, RUN_STARTED + RUN_LIMIT) : started + budget;
    const fullTrackRequired = (longTrack || simplified) && options.mode === "single";
    if (sameLanguage) {
      const total = [...track.paragraphs.values()].filter(p => p.items.length).length;
      const translations = new Map(track.cues.map(cue => [cue.text, cue.text]));
      const body = render(track, translations, options, "");
      const tag = `translated; long=${Number(longTrack)}; cues=${total}/${total}`;
      log(`result=translated ready=${total}/${total} post=0 get=0 output=hans`);
      return finishIntent(intent, sourceResponse(source, body, tag),
        { full: true, ready: total, total, options, long: Number(longTrack), fromSource: true });
    }
    const stamp = simplified ? trackStamp(track) : undefined;
    // Entries are keyed by their text, so they stay valid for the current track.
    // Show what matches it, but do not keep the player on this chain.
    let chainStop = previousRound && stamp !== previousRound.stamp ? "source_changed" : "";
    const cache = captionCache(request, state);
    const records = cacheTracks(cache);
    const previous = records.find(record => record.track === cache.track);
    const saved = combinedCache(cache, records);
    let candidate = null;
    if (simplified && official.status === 200) {
      try { candidate = parseTrack(official.body, request, true); } catch (_) { candidate = null; }
    }
    const aligned = simplified ? alignOfficial(track, candidate, saved) : 0;
    if (simplified) {
      const reason = official.status !== 200 ? "unavailable" : !official.body?.trim() ? "empty" :
        !candidate ? "parse" : !candidate.cues.length ? "empty" : !aligned ? "no_match" : "matched";
      log(`official_cues=${candidate?.cues.length || 0} aligned=${aligned} check=${reason}`);
    }
    const fingerprints = new Map();
    const translations = new Map();
    const items = [];
    for (const cue of track.cues) {
      if (fingerprints.has(cue.text)) continue;
      const hash = fingerprint(cue.text);
      fingerprints.set(cue.text, hash);
      const value = cue.local || saved.get(hash);
      if (value && (!simplified || cue.local || usableChinese(cue.text, value))) translations.set(cue.text, value);
      else items.push({ id: items.length + 1, text: cue.text });
    }

    const cached = track.cues.filter(cue => translations.has(cue.text)).length - aligned;
    if (previousRound && (cached < previousRound.translated || track.cues.length !== previousRound.cues)) {
      chainStop = chainStop || "cache_changed";
    }
    const maxPostSize = longTrack ? 16_000 : 12_000;
    const postSize = longTrack ? Math.min(maxPostSize, Math.max(2_000, Number(previous?.postSize) || maxPostSize)) : maxPostSize;
    const excluded = [];
    const batches = simplified && items.length <= SINGLE_CUE_LIMIT ? [] : batchBySize(items, postSize, LONG_POST_LIMIT, excluded);
    if ((longTrack && cached && !simplified) || (simplified && batches.length > 1)) useAllWorkers(batches);
    // A track's lang label can be wrong: a German line sent as English comes
    // back untranslated. Let both services detect the language themselves.
    const url = GOOGLE + "&sl=" + (simplified ? "auto" : encodeURIComponent(translationLanguage(state.source))) + "&tl=" + encodeURIComponent(simplified ? "zh-CN" : translationLanguage(state.target));
    const failures = new Set();
    const counts = {
      post: 0, get: 0, splits: 0, retries: 0, backup: 0, times: [], backupTimes: [], backupFailures: new Set(),
      maxPost: Math.min(LONG_POST_LIMIT, CHAIN_POST_LIMIT - (previousRound?.post || 0)),
      maxGet: Math.min(LONG_GET_LIMIT, CHAIN_GET_LIMIT - (previousRound?.get || 0))
    };
    const storedPause = readStore(GOOGLE_PAUSE_KEY)?.until;
    let pauseUntil = Number.isFinite(storedPause) ? storedPause : 0;
    let blocked = pauseUntil > Date.now();
    if (blocked) failures.add("blocked");
    let finished = false;
    const open = () => !finished && Date.now() < deadline && ownsIntent(intent);
    const pending = () => items.filter(item => !translations.has(item.text));
    const fromBackup = new Set();
    const active = () => {
      if (blocked || !open()) return false;
      const sharedPause = readStore(GOOGLE_PAUSE_KEY)?.until;
      if (!Number.isFinite(sharedPause) || sharedPause <= Date.now()) return true;
      pauseUntil = sharedPause;
      blocked = true;
      failures.add("blocked");
      return false;
    };

    function accept(outcome) {
      if (finished) return;
      if (outcome.result) {
        for (const [text, translated] of outcome.result) {
          if (simplified && !usableChinese(text, translated)) {
            failures.add("unchanged");
            continue;
          }
          translations.set(text, translated);
        }
        if (simplified && !pending().length) return finish(false);
      }
      if (outcome.kind !== "ok") failures.add(outcome.kind);
      if (["sorry", "redirect", "blocked"].includes(outcome.kind)) {
        blocked = true;
        const current = readStore(GOOGLE_PAUSE_KEY)?.until;
        pauseUntil = Math.max(pauseUntil, Number.isFinite(current) ? current : 0, outcome.pause || Date.now() + DEFAULT_GOOGLE_PAUSE_MS);
        writeStore(GOOGLE_PAUSE_KEY, { until: pauseUntil });
      }
    }

    function acceptBackup(result) {
      if (finished) return;
      for (const [text, translated] of result) {
        if (translations.has(text)) continue;
        if (!usableChinese(text, translated)) {
          counts.backupFailures.add("unchanged");
          continue;
        }
        translations.set(text, translated);
        fromBackup.add(text);
      }
      if (!pending().length) finish(false);
    }

    let backup;
    function startBackup() {
      if (!simplified || !pending().length) return backup;
      if (!backup) backup = runBackup({
        pending, active: open, deadline, accept: acceptBackup, counts
      }).catch(() => {});
      return backup;
    }

    const timer = setTimeout(() => finish(true), Math.max(0, deadline - Date.now()));
    // Both services start at once from opposite ends of the track.
    startBackup();
    function finish(timedOut) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (!ownsIntent(intent)) return pendingReply(undefined, simplified);
      if (timedOut) failures.add("timeout");
      const translated = track.cues.filter(cue => translations.has(cue.text)).length;
      const missing = track.cues.length - translated;
      const paragraphs = [...track.paragraphs.values()].filter(paragraph => paragraph.items.length);
      const ready = paragraphs.filter(paragraph => paragraph.items.every(item => translations.has(item.text))).length;
      const nearlyComplete = simplified && isPlayablePartial(ready, paragraphs.length, translated, track.cues.length);
      // A source that changed mid-chain may be truncated: never call it complete.
      const uncertain = chainStop === "source_changed";
      const playablePartial = simplified && (missing > 0 || uncertain);
      const added = translated - cached - aligned;
      const backupFailures = counts.backupFailures.size ? " ms_failures=" + [...counts.backupFailures].join(",") : "";
      const backupAdded = track.cues.filter(cue => fromBackup.has(cue.text)).length;
      const retrySmaller = longTrack && !!missing && !blocked && (failures.has("size") ||
        (added === 0 && [...failures].some(recoverable)));
      const nextSize = retrySmaller ? Math.max(2_000, Math.floor(postSize / 2)) : postSize;
      const savedNew = (added > 0 || aligned > 0 || nextSize !== postSize) && saveCache(cache, translations, fingerprints, longTrack ? nextSize : undefined);
      if (playablePartial) {
        const totalPost = counts.post + (previousRound?.post || 0);
        const totalGet = counts.get + (previousRound?.get || 0);
        pauseUntil = Math.max(pauseUntil, Number(readStore(GOOGLE_PAUSE_KEY)?.until) || 0);
        // A nearly complete track is worth more now than after another round.
        let stop = chainStop ? chainStop : nearlyComplete ? "playable" :
          (blocked || pauseUntil > Date.now()) && !backupAdded ? "paused" :
          translated <= cached ? "no_progress" :
          round >= MAX_ROUNDS ? "round_limit" :
          Date.now() - state.started >= CHAIN_TTL - 3500 ? "time_limit" :
          totalPost >= CHAIN_POST_LIMIT || totalGet >= CHAIN_GET_LIMIT ? "request_limit" :
          !savedNew || !cacheConfirmed(cache, translations, fingerprints) ? "cache_unconfirmed" : "";
        if (!stop) {
          const next = scheduleNext(intent, {
            stamp, ready, total: paragraphs.length, translated, cues: track.cues.length,
            post: totalPost, get: totalGet
          });
          if (next) {
            log(`result=continue round=${round} next=${round + 1} ready=${ready}/${paragraphs.length} ` +
              `cached=${cached} aligned=${aligned} google=${added - backupAdded} microsoft=${backupAdded} missing=${missing} saved=1 ` +
              `post=${counts.post} get=${counts.get} google_ms=${timeRange(counts.times)} ` +
              `microsoft_ms=${timeRange(counts.backupTimes)} work_ms=${Date.now() - started}` +
              (failures.size ? ` failures=${[...failures].join(",")}` : "") + backupFailures);
            return complete({ response: redirect(redirectUrl(request.clean, next)) });
          }
          stop = "handoff_failed";
        }
        log(`round=${round} stop=${stop}`);
      }
      if (!simplified && !longTrack && savedNew && !blocked && missing && !playablePartial && state.reloads < 3 && Date.now() - state.started < RELOAD_TTL) {
        const reloads = state.reloads + 1;
        if (writeStore(key, { ...state, phase: "redirect", reloads, owner: undefined })) {
          log(`result=reload attempt=${reloads} translated=${translated} total=${track.cues.length}`);
          return complete({ response: redirect(redirectUrl(request.clean, state.token)) });
        }
      }
      const paused = Math.max(0, Math.ceil((pauseUntil - Date.now()) / 1000));
      const backupPaused = Math.max(0, Math.ceil(((Number(readStore(MICROSOFT_PAUSE_KEY)?.until) || 0) - Date.now()) / 1000));
      const diagnostic = !simplified && translated === 0 && options.diagnostics && failures.size ? diagnosticText(failures) : "";
      const result = !missing && !uncertain ? "translated" : fullTrackRequired && !playablePartial ? "preparing" :
        diagnostic ? "diagnostic" : translated || simplified ? "partial" : "source";
      const notice = playablePartial ? partialNotice(ready, uncertain ? Math.max(paragraphs.length, previousRound.total) : paragraphs.length, paused > 0 || backupPaused > 0) : "";
      let body;
      if (result !== "source" && result !== "preparing") {
        try {
          body = render(track, translations, options, diagnostic, notice);
        } catch (_) {
          log("result=render_error");
          return finishIntent(intent, fullTrackRequired ? progressResponse(0, paragraphs.length, paused, "prepare_error", simplified) : sourceResponse(source));
        }
      }
      log(`result=${result} long=${Number(longTrack)} cues=${track.cues.length} cached=${cached} translated=${translated} ` +
        `missing=${missing} ready=${ready}/${paragraphs.length} post=${counts.post} get=${counts.get} ` +
        `splits=${counts.splits} retries=${counts.retries} pause_s=${paused}` +
        ` work_ms=${Date.now() - started} round=${round}` +
        (simplified ? ` google_ms=${timeRange(counts.times)} microsoft_ms=${timeRange(counts.backupTimes)} ms_pause_s=${backupPaused}` : "") +
        (simplified ? ` output=hans aligned=${aligned} google=${added - backupAdded} microsoft=${backupAdded} ms_post=${counts.backup} isolated=${excluded.length} saved=${Number(savedNew)}` : "") +
        (simplified && failures.size ? ` failures=${[...failures].join(",")}` : "") + backupFailures);
      if (result === "source") return finishIntent(intent, sourceResponse(source));
      const tag = `${result}; long=${Number(longTrack)}; cues=${ready}/${paragraphs.length}`;
      if (result === "preparing") {
        return finishIntent(intent, progressResponse(ready, paragraphs.length, paused, tag, simplified));
      }
      return finishIntent(intent, sourceResponse(source, body, tag),
        { full: result === "translated", playablePartial, ready, total: paragraphs.length, options, long: Number(longTrack), stamp });
    }

    if (longTrack || simplified) {
      await runLongJobs(batches, { active, translate: translations, accept, url, deadline, counts, adaptive: simplified });
    } else {
      await eachConcurrent(batches, 4, active, async batch => {
        counts.post++;
        const post = await googleRequest("post", {
          url, headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" },
          body: "q=" + encodeURIComponent(markTranslation(batch))
        }, batch, deadline, { strict: simplified });
        accept(post);
        if (!active() || post.result) return;
        const parts = batchBySize(batch, 5_000, 8);
        await eachConcurrent(parts, 2, active, async part => {
          counts.get++;
          accept(await googleRequest("get", { url: url + "&q=" + encodeURIComponent(markTranslation(part)) }, part, deadline,
            { strict: simplified }));
        });
      });
    }
    if (simplified && active()) {
      const remaining = items.filter(item => !translations.has(item.text));
      const individual = remaining.length <= INDIVIDUAL_LIMIT ? remaining : excluded;
      if (individual.length) {
        await eachConcurrent(individual.slice(0, INDIVIDUAL_LIMIT), LONG_GET_WORKERS, active, async item => {
          if (translations.has(item.text)) return;
          let query;
          try {
            query = "q=" + encodeURIComponent(item.text);
          } catch (_) {
            failures.add("parse");
            return;
          }
          if (query.length > maxPostSize) {
            failures.add("size");
            return;
          }
          const parsing = { unmarked: true };
          if (counts.post < counts.maxPost) {
            counts.post++;
            const outcome = await googleRequest("post", {
              url, headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" }, body: query
            }, [item], deadline, parsing);
            accept(outcome);
            if (!recoverable(outcome.kind) && outcome.kind !== "method") return;
          }
          if (!active() || counts.get >= counts.maxGet || query.length > 5_000) return;
          counts.get++;
          accept(await googleRequest("get", { url: url + "&" + query }, [item], deadline, parsing));
        });
      }
    }
    await startBackup();
    finish(false);
  }

  const marked = typeof $request !== "undefined" && /[?&]__sryt=/.test($request?.url || "");
  try {
    const request = parseRequest($request);
    if (!request) return marked ? rejectReplay() : complete({});
    onRequest(request).catch(() => {
      if (request.token === undefined) return complete({});
      const intent = readIntent(request.token, request.clean);
      return intent ? pendingReply(undefined, simplifiedTarget(intent.state.target)) : rejectReplay();
    });
  } catch (_) {
    if (marked) rejectReplay();
    else complete({});
  }
})();

})();
