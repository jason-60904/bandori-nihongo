/* 歌詞文法課：每首只引用一兩句（引用目的為文法解說），出處與查證紀錄見 SOURCES.md。
   day = 對應 30 天課表 grammar-by-day.md 的 Day；day:null = 課表外的補充。 */
window.SONGS = [
{
  id:'mayoiuta', band:'MyGO!!!!!', cls:'mygo', title:'迷星叫', yomi:'まよいうた',
  lines:[{ja:'こんな僕でも　ここにいる', yomi:'こんな ぼくでも ここに いる', zh:'就算是這樣的我，也在這裡。'}],
  points:[
    {day:11, t:'場所 に いる（存在）', d:'「ここに いる」＝在這裡。人、動物用「いる」，東西用「ある」。'},
    {day:5, t:'こんな＋名詞', d:'こそあど的一員：こんな（這樣的）／そんな／あんな／どんな（怎樣的）。'},
    {day:null, t:'名詞＋でも（就算是…也）', d:'「僕でも」＝就算是我也。N4 常見用法，先認得就好。'}
  ],
  vocab:[['僕','ぼく','我（男性自稱，歌詞裡女生也常用）'],['ここ','ここ','這裡'],['いる','いる','（人、動物）在；2類動詞']],
  quiz:{q:'教室に 先生が ___。', opts:['います','あります','です','いきます'], a:0, ex:'先生是人 → 用「います」。東西才用「あります」。'},
  links:[{label:'官方 MV（MyGO!!!!! YouTube）', url:'https://www.youtube.com/watch?v=w-Gvclnnfpc'}],
  lyricUrl:'https://www.uta-net.com/song/327553/'
},
{
  id:'haruhikage', band:'MyGO!!!!!', cls:'mygo', title:'春日影（MyGO!!!!! ver.）', yomi:'はるひかげ',
  lines:[{ja:'世界で　僕は　ひとりぼっちだった', yomi:'せかいで ぼくは ひとりぼっちだった', zh:'在這世界上，我曾經孤零零一個人。'}],
  points:[
    {day:5, t:'は（主題）', d:'「僕は」＝說到我。當助詞時 は 唸 wa。'},
    {day:8, t:'場所 で', d:'「世界で」＝在世界（這個範圍）裡。で 表示動作或狀態發生的地方、範圍。'},
    {day:10, t:'名詞過去式', d:'禮貌體：ひとりぼっちでした；普通形（Day 17）：ひとりぼっちだった。'}
  ],
  vocab:[['世界','せかい','世界'],['ひとりぼっち','ひとりぼっち','孤零零一個人'],['春','はる','春天']],
  quiz:{q:'きのうは 雨___。（普通形・過去）', opts:['だった','でした','だ','です'], a:0, ex:'名詞過去：普通形「だった」、禮貌體「でした」。題目要普通形。'},
  links:[{label:'官方 MV（MyGO!!!!! YouTube）', url:'https://www.youtube.com/watch?v=ZsvJUh03MwI'}],
  lyricUrl:'https://www.uta-net.com/song/345583/'
},
{
  id:'utakotoba', band:'MyGO!!!!!', cls:'mygo', title:'詩超絆', yomi:'',
  lines:[{ja:'一緒に泣きたいよ', yomi:'いっしょに なきたいよ', zh:'想和你一起哭。'},{ja:'一緒に笑いたいよ', yomi:'いっしょに わらいたいよ', zh:'想和你一起笑。'}],
  points:[
    {day:15, t:'V-ます＋たい（想做）', d:'泣きます→泣きたい、笑います→笑いたい。變化像い形容詞：泣きたくない（不想哭）。'},
    {day:7, t:'一緒に（一起）', d:'常跟「と」一起用：友達と一緒に＝和朋友一起。'},
    {day:null, t:'句尾 よ', d:'把自己的想法、新資訊告訴對方，語氣更強。'}
  ],
  vocab:[['一緒に','いっしょに','一起'],['泣く','なく','哭；1類動詞'],['笑う','わらう','笑；1類動詞']],
  quiz:{q:'日本へ 行き___です。', opts:['たい','ない','ます','て'], a:0, ex:'V-ます（行き）＋たい＝想去。'},
  links:[{label:'官方 MV（MyGO!!!!! YouTube）', url:'https://www.youtube.com/watch?v=wJ-OebTVyvk'}],
  lyricUrl:'https://www.uta-net.com/song/345582/'
},
{
  id:'hekitenbansou', band:'MyGO!!!!!', cls:'mygo', title:'碧天伴走', yomi:'へきてんばんそう',
  lines:[{ja:'迷っても　君と進んでみたいよ', yomi:'まよっても きみと すすんでみたいよ', zh:'就算會迷惘，也想和你一起試著往前走。'}],
  points:[
    {day:20, t:'V-て＋も（即使）', d:'迷う→迷って→迷っても＝就算迷惘也…。'},
    {day:7, t:'人 と（和誰一起）', d:'「君と」＝和你。'},
    {day:19, t:'V-て＋みる（試試看）', d:'進む→進んで→進んでみる＝試著前進。'},
    {day:15, t:'〜たい', d:'進んでみる＋たい→進んでみたい＝想試著前進。'}
  ],
  vocab:[['迷う','まよう','迷惘、迷路；1類動詞'],['君','きみ','你（親密）'],['進む','すすむ','前進；1類動詞']],
  quiz:{q:'雨が 降っ___、行きます。', opts:['ても','たら','から','て'], a:0, ex:'「降っても」＝就算下雨也要去。'},
  links:[{label:'官方 MV（MyGO!!!!! YouTube）', url:'https://www.youtube.com/watch?v=zsO9_fZP2Uc'}],
  lyricUrl:'https://www.uta-net.com/song/342098/'
},
{
  id:'kuronobirthday', band:'Ave Mujica', cls:'mujica', title:'黒のバースデイ', yomi:'くろのバースデイ',
  lines:[{ja:'見える　見える　見えないものが　ほら', yomi:'みえる みえる みえないものが ほら', zh:'看得見、看得見，那看不見的東西——你看。'}],
  points:[
    {day:18, t:'見える（自然看得見）', d:'不是刻意去看，而是「映入眼簾」。和可能形「見られる（能看）」不同。'},
    {day:15, t:'ない形', d:'見える→見えない（看不見）。2類動詞：去る＋ない。'},
    {day:17, t:'名詞修飾', d:'普通形直接放在名詞前：見えない＋もの＝看不見的東西。'},
    {day:null, t:'ほら', d:'「你看！」叫對方注意。'}
  ],
  vocab:[['見える','みえる','看得見；2類動詞'],['もの','もの','東西'],['黒','くろ','黑色']],
  quiz:{q:'「わかる」的ない形是？', opts:['わからない','わかない','わかりない','わかるない'], a:0, ex:'1類動詞：う段→あ段＋ない。る→ら → わからない。'},
  links:[{label:'官方 MV（Ave Mujica YouTube）', url:'https://www.youtube.com/watch?v=WIhtJ7eJ-oI'}],
  lyricUrl:'https://www.uta-net.com/song/336155/'
},
{
  id:'kamisamabaka', band:'Ave Mujica', cls:'mujica', title:'神さま、バカ', yomi:'かみさま、バカ',
  lines:[{ja:'ねぇ　なにを恨めばいいの', yomi:'ねぇ なにを うらめば いいの', zh:'吶，我到底該怨恨什麼才好？'}],
  points:[
    {day:20, t:'〜ば（假定形）', d:'1類：う段→え段＋ば。恨む→恨めば。'},
    {day:20, t:'疑問詞＋V-ば いい？', d:'「該…才好？」請教做法：何を 買えば いいですか（該買什麼好？）。'},
    {day:8, t:'を（受詞）', d:'「なにを」＝把什麼（當成對象）。'},
    {day:null, t:'句尾 の', d:'口語問句：いいの？＝好嗎？'}
  ],
  vocab:[['恨む','うらむ','怨恨（超出 N4，認得即可）'],['なに','なに','什麼'],['いい','いい','好']],
  quiz:{q:'どこで 降り___ いいですか。', opts:['れば','たら','ても','て'], a:0, ex:'降りる是2類：る→れば → 降りれば いいですか（該在哪裡下車？）。'},
  links:[{label:'官方 MV（Ave Mujica YouTube）', url:'https://www.youtube.com/watch?v=OT9KqYBAkQc'}],
  lyricUrl:'https://www.uta-net.com/song/337099/'
},
{
  id:'avemujica', band:'Ave Mujica', cls:'mujica', title:'Ave Mujica', yomi:'',
  lines:[{ja:'大丈夫 何も怖くないわ', yomi:'だいじょうぶ なにも こわくないわ', zh:'沒事的，什麼都不可怕喔。'}],
  points:[
    {day:11, t:'何も＋否定（什麼都不）', d:'何も ありません＝什麼都沒有；何も 怖くない＝什麼都不可怕。'},
    {day:9, t:'い形容詞否定', d:'怖い→怖くない（去い＋くない）。'},
    {day:9, t:'大丈夫', d:'な形容詞「沒問題、沒事」。'},
    {day:null, t:'句尾 わ', d:'偏女性、帶戲劇感的語氣，動畫和歌詞常見，自己說話先不用學。'}
  ],
  vocab:[['大丈夫','だいじょうぶ','沒問題'],['何も','なにも','（接否定）什麼都'],['怖い','こわい','可怕']],
  quiz:{q:'この 本は おもしろ___です。（否定）', opts:['くない','じゃない','ない','くなかった'], a:0, ex:'い形容詞否定：おもしろい→おもしろくない。'},
  links:[{label:'官方影片（バンドリちゃんねる☆）', url:'https://www.youtube.com/watch?v=QDsd0nyzwz0'}],
  lyricUrl:'https://www.uta-net.com/song/343286/'
},
{
  id:'hidamari', band:'Roselia', cls:'roselia', title:'陽だまりロードナイト', yomi:'ひだまりロードナイト',
  lines:[{ja:'「あなたがいれば、怖くないよ」', yomi:'あなたが いれば、こわくないよ', zh:'「只要有你在，我就不害怕。」'}],
  points:[
    {day:11, t:'N が いる', d:'「あなたが いる」＝你在。存在句的主語用が。'},
    {day:20, t:'〜ば（只要…的話）', d:'2類：る→れば。いる→いれば。'},
    {day:9, t:'い形容詞否定', d:'怖い→怖くない。'}
  ],
  vocab:[['あなた','あなた','你'],['怖い','こわい','可怕'],['陽だまり','ひだまり','向陽處（課表外）']],
  quiz:{q:'時間が あれ___、行きます。', opts:['ば','て','も','と'], a:0, ex:'ある→あれば＝如果有時間的話就去。'},
  links:[
    {label:'官方音源（Roselia - Topic，YouTube Music 發行）', url:'https://www.youtube.com/watch?v=KjgjeK-ppd0'},
    {label:'官方 Live 片段（バンドリちゃんねる☆）', url:'https://www.youtube.com/watch?v=YcyAJrFo4yg'}
  ],
  lyricUrl:'https://www.uta-net.com/song/231826/'
},
{
  id:'yakusoku', band:'Roselia', cls:'roselia', title:'約束', yomi:'やくそく',
  lines:[{ja:'進む道は幸せよりも　辛い事が多いかもね', yomi:'すすむ みちは しあわせよりも つらいことが おおいかもね', zh:'前進的路上，辛苦的事也許比幸福還多呢。'}],
  points:[
    {day:17, t:'名詞修飾（辭書形＋N）', d:'進む＋道＝前進的路。'},
    {day:16, t:'比較：A より B が〜', d:'幸せよりも 辛い事が 多い＝辛苦的事比幸福多。も 加強語氣。'},
    {day:null, t:'〜かも（也許）', d:'「かもしれない」的口語省略，N4 文法，先認得。'},
    {day:null, t:'句尾 ね', d:'徵求共鳴：「…呢」。'}
  ],
  vocab:[['道','みち','路'],['幸せ','しあわせ','幸福'],['辛い','つらい','辛苦、難受'],['多い','おおい','多']],
  quiz:{q:'電車は バス___ 速いです。', opts:['より','ほど','から','まで'], a:0, ex:'A は B より〜＝A 比 B 更…：電車比公車快。'},
  links:[
    {label:'官方音源（Roselia - Topic，YouTube Music 發行）', url:'https://www.youtube.com/watch?v=Xrx-qzgzhek'},
    {label:'單曲 CM（バンドリちゃんねる☆）', url:'https://www.youtube.com/watch?v=0izbwRY_JGk'}
  ],
  lyricUrl:'https://www.uta-net.com/song/280115/'
},
{
  id:'blackshout', band:'Roselia', cls:'roselia', title:'BLACK SHOUT', yomi:'',
  lines:[{ja:'迷わず進もう', yomi:'まよわず すすもう', zh:'毫不猶豫地前進吧。'}],
  points:[
    {day:19, t:'意向形（…吧）', d:'1類：う段→お段＋う。進む→進もう。2類：食べる→食べよう。'},
    {day:null, t:'V-ず（＝V-ないで）', d:'書面、歌詞常見：迷わず＝迷わないで（不迷惘地）。'}
  ],
  vocab:[['迷う','まよう','迷惘；1類動詞'],['進む','すすむ','前進；1類動詞']],
  quiz:{q:'いっしょに 帰___。（意向形）', opts:['ろう','る','れ','らない'], a:0, ex:'帰る是1類：る→ろう → 帰ろう（一起回去吧）。'},
  links:[{label:'官方 MV（バンドリちゃんねる☆）', url:'https://www.youtube.com/watch?v=ALXxQffcZOk'}],
  lyricUrl:'https://www.uta-net.com/song/227847/'
}
];
