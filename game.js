/* ---------- 한글 도우미 ---------- */
const CHO=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const BASIC=['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ','ㅅ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const NAME={'ㄱ':'기역','ㄴ':'니은','ㄷ':'디귿','ㄹ':'리을','ㅁ':'미음','ㅂ':'비읍','ㅅ':'시옷','ㅇ':'이응','ㅈ':'지읒','ㅊ':'치읓','ㅋ':'키읔','ㅌ':'티읕','ㅍ':'피읖','ㅎ':'히읗'};
const JUNG=['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
const SIMPLE_V=[0,4,8,13,18,20]; // ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ
const JONG_OK={1:'ㄱ',4:'ㄴ',8:'ㄹ',16:'ㅁ',17:'ㅂ',21:'ㅇ'}; // 받침 단계에서 쓰는 받침
const SIMILAR=[['ㄱ','ㅋ'],['ㄴ','ㄷ','ㅌ','ㄹ'],['ㅁ','ㅂ','ㅍ'],['ㅅ','ㅈ','ㅊ'],['ㅇ','ㅎ']];
const dec=s=>{const c=s.charCodeAt(0)-0xAC00;return{cho:Math.floor(c/588),jung:Math.floor(c%588/28),jong:c%28}};
const comp=(c,j,k)=>String.fromCharCode(0xAC00+c*588+j*28+k);
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b};

/* ---------- 그림 단어 (5~6살이 아는 구체적인 낱말) ---------- */
const parseW=s=>{const m=s.match(/^([가-힣]+)(.+)$/);const d=dec(m[1]);return{w:m[1],e:m[2],cho:CHO[d.cho],d}};
const RAW='기린🦒,고양이🐱,거북이🐢,곰🐻,강아지🐶,귤🍊,기차🚂,가방🎒,감자🥔,나비🦋,나무🌳,눈사람⛄,늑대🐺,당근🥕,돼지🐷,도넛🍩,달🌙,다람쥐🐿️,달팽이🐌,돌고래🐬,라면🍜,로봇🤖,레몬🍋,라디오📻,모자🧢,문어🐙,물고기🐟,말🐴,무지개🌈,바나나🍌,버스🚌,비행기✈️,배🍐,별⭐,병아리🐥,사과🍎,사자🦁,수박🍉,시계⏰,소🐮,신발👟,상어🦈,우유🥛,오리🦆,양🐑,우산☂️,원숭이🐒,아이스크림🍦,여우🦊,오이🥒,자동차🚗,쥐🐭,자전거🚲,주스🧃,장갑🧤,치즈🧀,초콜릿🍫,축구공⚽,책📕,케이크🍰,코끼리🐘,쿠키🍪,카메라📷,토끼🐰,토마토🍅,트럭🚚,택시🚕,튤립🌷,포도🍇,피자🍕,펭귄🐧,피아노🎹,팝콘🍿,하마🦛,호랑이🐯,햄버거🍔,해바라기🌻,해☀️,호박🎃';
const WORDS=RAW.split(',').map(parseW);
// 받침 단계에만 나오는 낱말
const EXTRA='빵🍞,밤🌰,문🚪,손✋,집🏠,연필✏️,공🏀,반지💍,선물🎁,풍선🎈'.split(',').map(parseW);
const BWORDS=WORDS.concat(EXTRA).filter(x=>JONG_OK[x.d.jong]);

/* ---------- 시우용 초6 문제 ---------- */
const VOCAB=[
 ['배려','도와주거나 보살펴 주려고 마음을 씀'],['갈등','생각이나 처지가 달라 서로 부딪침'],['협동','서로 마음과 힘을 하나로 합함'],
 ['존중','높이어 귀중하게 대함'],['근거','의견이나 주장의 까닭이 되는 것'],['요약','글이나 말의 중요한 내용을 간추림'],
 ['비유','어떤 것을 비슷한 다른 것에 빗대어 나타냄'],['추론','아는 것을 바탕으로 다른 것을 미루어 생각함'],['관점','어떤 것을 바라보는 입장'],
 ['절약','함부로 쓰지 않고 꼭 필요한 데만 써서 아낌'],['인내','괴로움이나 어려움을 참고 견딤'],['호기심','모르는 것을 알고 싶어 하는 마음'],
 ['성찰','자기 마음과 행동을 돌아보며 깊이 살핌'],['공감','남의 감정이나 생각을 자기도 그렇다고 느낌'],['편견','한쪽으로 치우친 공정하지 못한 생각'],
 ['실천','생각한 것을 실제로 행함'],['신중하다','매우 조심스럽다'],['막연하다','뚜렷하지 못하고 어렴풋하다'],
 ['유창하다','말이나 글이 물 흐르듯 거침이 없다'],['머뭇거리다','선뜻 하지 못하고 자꾸 망설이다'],['빈번하다','매우 자주 일어나다'],
 ['엄격하다','규칙이나 태도가 매우 엄하고 철저하다'],['자부심','자기와 관련된 것을 당당하게 여기는 마음'],['의존','다른 것에 기대어 의지함'],
 ['지혜','이치를 빨리 깨닫고 일을 바르게 처리하는 능력'],['보존','잘 보호하고 간수하여 남김'],['순환','되풀이하여 돌고 도는 것'],
 ['증발','액체가 표면에서 기체로 변함'],['분해','여러 부분이 합쳐진 것을 낱낱으로 나눔'],['기여','도움이 되도록 이바지함'],
 ['모방','다른 것을 본뜨거나 흉내 냄'],['고유','본디부터 그것만 특별히 가지고 있음'],['풍습','옛날부터 전해 오는 생활 습관'],
 ['조화','서로 잘 어울림'],['개선','잘못되거나 부족한 것을 고쳐 더 좋게 만듦']
];
const IDIOM=[
 ['일석이조','한 가지 일로 두 가지 이익을 얻음'],['동문서답','묻는 말에 엉뚱한 대답을 함'],['우왕좌왕','이리저리 오가며 갈피를 잡지 못함'],
 ['유비무환','미리 준비하면 걱정할 것이 없음'],['작심삼일','굳게 한 결심이 사흘을 가지 못함'],['다다익선','많으면 많을수록 더 좋음'],
 ['십중팔구','열 가운데 여덟이나 아홉, 거의 틀림없음'],['소탐대실','작은 것을 탐내다가 큰 것을 잃음'],['대기만성','큰 인물은 오랜 노력 끝에 늦게 이루어짐'],
 ['티끌 모아 태산','아주 작은 것도 모이면 큰 것이 됨'],['소 잃고 외양간 고친다','일이 잘못된 뒤에야 뒤늦게 손을 씀'],
 ['원숭이도 나무에서 떨어진다','아무리 잘하는 사람도 실수할 때가 있음'],['등잔 밑이 어둡다','가까이 있는 것을 오히려 잘 모름'],
 ['가는 말이 고와야 오는 말이 곱다','내가 남에게 잘해야 남도 나에게 잘함'],['백지장도 맞들면 낫다','쉬운 일도 함께 하면 더 쉬움']
];
const SPELL=[
 ['오늘이 (    )이야?','며칠','몇일',"'몇 일'이 아니라 '며칠'로 써요."],
 ['숙제를 (    ) 끝냈다.','금세','금새',"'금시에'가 줄어든 말이라 '금세'예요."],
 ['밥 먹고 (    )를 했다.','설거지','설겆이',"'설거지'가 표준어예요."],
 ['참 (    ) 일이네!','희한한','희안한',"'희한하다'로 써요."],
 ['(    ) 만난 친구','오랜만에','오랫만에',"'오래간만에'가 줄어서 '오랜만에'예요."],
 ['비가 오는데 이제 (    )?','어떡해','어떻해',"'어떻게 해'가 줄어서 '어떡해'예요."],
 ['거기 들어가면 안 (    ).','돼','되',"'되어'로 바꿔 말이 되면 '돼'를 써요. '안 되어' → '안 돼'"],
 ['(    )로 이렇게 일찍 왔어?','웬일','왠일',"'어찌 된 일'이라는 뜻은 '웬일'이에요."],
 ['(    ) 기분이 좋아.','왠지','웬지',"'왜인지'가 줄어서 '왠지'예요."],
 ['(    )를 베고 잠들었다.','베개','배개',"머리를 '베는' 물건이라 '베개'예요."],
 ['손을 (    ) 씻자.','깨끗이','깨끗히',"'-하다'가 붙는 말이라도 '깨끗이'로 써요."],
 ['하나하나 (    ) 확인했다.','일일이','일일히',"'일일이'가 맞아요."],
 ['(    ) 생각해 보았다.','곰곰이','곰곰히',"'곰곰이'가 맞아요."],
 ['위험을 (    ) 친구를 구했다.','무릅쓰고','무릎쓰고',"'무릅쓰다'는 무릎과 상관없어요."],
 ['감기가 다 (    ).','나았다','낳았다',"병이 좋아지면 '낫다', 아기를 낳을 땐 '낳다'예요."],
 ['퀴즈 정답을 (    ).','맞혔다','맞췄다',"정답을 고르면 '맞히다', 비교하거나 짝을 지으면 '맞추다'예요."],
 ['손가락으로 북쪽을 (    ).','가리켰다','가르쳤다',"방향을 짚으면 '가리키다', 지식을 알려 주면 '가르치다'예요."],
 ['나와 친구는 생각이 (    ).','다르다','틀리다',"같지 않으면 '다르다', 맞지 않으면 '틀리다'예요."],
 ['너무 (    ) 웃음이 났다.','어이없어서','어의없어서',"'어이없다'가 맞아요."],
 ['(    ) 그럴 필요 없어.','굳이','구지',"'굳이'로 쓰고 [구지]로 읽어요."],
 ['내일 다시 연락(    ).','할게','할께',"'-ㄹ게'는 [께]로 소리 나도 '게'로 써요."]
];
const ANT=[['증가','감소'],['찬성','반대'],['원인','결과'],['수입','수출'],['공격','수비'],['확대','축소'],['긍정','부정'],['입구','출구'],['성공','실패'],['장점','단점'],['낙관','비관'],['우연','필연']];
const SYN=[['근심','걱정'],['가끔','이따금'],['결점','단점'],['목적','목표'],['친구','벗'],['방법','수단'],['차례','순서'],['참여','참가'],['생각','사고'],['재능','소질']];
VOCAB.push(['타협','서로 양보하여 뜻을 모음'],['논리','생각이나 말이 이치에 맞게 이어지는 짜임'],['상징','눈에 보이지 않는 뜻을 구체적인 사물로 나타냄'],['정체성','자기가 누구인지에 대한 생각과 특성'],['불가피하다','피할 수 없다'],['함축','말이나 글이 많은 뜻을 속에 담고 있음']);
const IDIOM_MORE=[
 ['일취월장','날마다 달마다 실력이 자라고 나아감'],['고진감래','고생 끝에 즐거움이 옴'],['역지사지','처지를 바꾸어 생각해 봄'],
 ['동고동락','괴로움과 즐거움을 함께함'],['새옹지마','인생의 좋은 일과 나쁜 일은 미리 알 수 없음'],['어부지리','둘이 다투는 사이에 엉뚱한 사람이 이익을 얻음'],
 ['이심전심','말하지 않아도 마음과 마음이 통함'],['우공이산','꾸준히 노력하면 큰일도 이룰 수 있음'],['자업자득','자기가 한 일의 결과를 자기가 받음'],
 ['청출어람','제자가 스승보다 더 나음'],['온고지신','옛것을 익혀 새것을 앎'],['과유불급','지나친 것은 모자란 것과 같음'],
 ['금상첨화','좋은 일 위에 또 좋은 일이 더해짐'],['설상가상','어려운 일이 겹쳐서 일어남'],['사필귀정','모든 일은 결국 바른길로 돌아감'],
 ['결초보은','죽어서도 잊지 않고 은혜를 갚음'],['죽마고우','어릴 때부터 함께 놀며 자란 친구'],['오리무중','일의 형편을 전혀 알 수 없음'],
 ['막상막하','누가 낫고 못한지 가리기 어려움'],['견물생심','물건을 보면 갖고 싶은 마음이 생김'],['반신반의','반은 믿고 반은 의심함'],
 ['마이동풍','남의 말을 귀담아듣지 않고 흘려버림'],['전화위복','나쁜 일이 오히려 좋은 일로 바뀜'],['타산지석','남의 하찮은 말이나 행동도 나를 닦는 데 도움이 됨'],
 ['형설지공','어려운 처지에서도 꾸준히 공부한 보람'],['감언이설','듣기 좋게 꾸민 달콤한 말']
];
IDIOM.push(...MORE.prov);IDIOM_MORE.push(...MORE.idiom);VOCAB.push(...MORE.vocab);SPELL.push(...MORE.spell);ANT.push(...MORE.ant);SYN.push(...MORE.syn);
const IDIOM4=IDIOM.filter(x=>!x[0].includes(' ')).concat(IDIOM_MORE);
const PROV=IDIOM.filter(x=>x[0].includes(' '));
const EW6=[['library','도서관'],['hospital','병원'],['museum','박물관'],['vacation','방학'],['weather','날씨'],['delicious','맛있는'],['dangerous','위험한'],
 ['famous','유명한'],['healthy','건강한'],['careful','조심하는'],['different','다른'],['important','중요한'],['interesting','재미있는'],['favorite','가장 좋아하는'],
 ['borrow','빌리다'],['remember','기억하다'],['invite','초대하다'],['practice','연습하다'],['exercise','운동하다'],['travel','여행하다'],['future','미래'],
 ['problem','문제'],['subject','과목'],['environment','환경'],['history','역사'],['festival','축제'],['newspaper','신문'],['restaurant','식당'],['Wednesday','수요일'],['February','2월']];
const GRAM=[
 ['I ___ to the park yesterday.','went',['go','goes'],'yesterday(어제)는 지난 일이라 went를 써요.'],
 ['She ___ soccer every Sunday.','plays',['play','playing'],'She는 한 사람이라 plays예요.'],
 ['What ___ you do last weekend?','did',['do','does'],'last weekend(지난 주말)는 지난 일이라 did예요.'],
 ['I am ___ than my brother.','taller',['tall','tallest'],'than(~보다) 앞에는 taller처럼 -er을 붙여요.'],
 ['He is the ___ student in my class.','tallest',['taller','tall'],'the ~est는 "가장 ~한"이에요.'],
 ['I will ___ my grandma tomorrow.','visit',['visited','visits'],'will 다음에는 동사 원래 모양을 써요.'],
 ['There ___ three cats on the sofa.','are',['is','am'],'three cats(여러 마리)라서 are예요.'],
 ["___ is your birthday? It's May 5th.",'When',['Where','Who'],'날짜를 물을 때는 When이에요.'],
 ["___ are you from? I'm from Korea.",'Where',['When','What'],'어디서 왔는지 물을 때는 Where예요.'],
 ['Can you ___ the piano?','play',['plays','played'],'Can 다음에는 동사 원래 모양을 써요.'],
 ["I'm ___ a book now.",'reading',['read','reads'],'지금 하고 있는 일은 be + -ing로 써요.'],
 ["How ___ is this cap? It's 10 dollars.",'much',['many','old'],'값을 물을 때는 How much예요.'],
 ["You ___ wear a helmet. It's dangerous.",'should',['are','did'],'should는 "~해야 한다"는 충고예요.'],
 ['My sister ___ to music yesterday.','listened',['listens','listen'],'지난 일은 동사에 -ed를 붙여요.']
];
const SCI=[
 ['지구가 스스로 하루에 한 바퀴씩 도는 것은?','자전',['공전','회전'],'지구의 자전 때문에 낮과 밤이 생겨요.'],
 ['지구가 태양 둘레를 1년에 한 바퀴씩 도는 것은?','공전',['자전','월식'],'공전 때문에 계절마다 보이는 별자리가 달라져요.'],
 ['낮과 밤이 생기는 까닭은?','지구의 자전',['지구의 공전','달의 공전'],'지구가 돌면서 태양 빛을 받는 쪽이 낮이 돼요.'],
 ['음력 15일쯤 볼 수 있는 둥근 달은?','보름달',['초승달','하현달'],'달의 모양은 약 30일마다 되풀이돼요.'],
 ['물질이 탈 때 꼭 필요한 기체는?','산소',['이산화 탄소','질소'],'연소에는 탈 물질, 산소, 발화점 이상의 온도가 필요해요.'],
 ['석회수를 뿌옇게 만드는 기체는?','이산화 탄소',['산소','수소'],'이산화 탄소는 석회수를 뿌옇게 흐리게 해요.'],
 ['불을 끄는 방법이 아닌 것은?','산소를 더 넣어 준다',['탈 물질을 없앤다','온도를 발화점 아래로 낮춘다'],'불을 끄려면 연소의 조건 가운데 하나를 없애야 해요.'],
 ['식물이 빛을 이용해 양분을 만드는 과정은?','광합성',['증산 작용','호흡'],'광합성은 주로 잎에서 일어나요.'],
 ['뿌리로 흡수한 물이 잎에서 수증기로 빠져나가는 것은?','증산 작용',['광합성','응결'],'증산 작용은 주로 잎의 기공에서 일어나요.'],
 ['식물에서 물이 이동하는 통로가 있는 곳은?','줄기',['꽃','열매'],'뿌리에서 흡수한 물은 줄기를 거쳐 잎으로 가요.'],
 ['꽃가루받이를 돕는 것이 아닌 것은?','돌',['곤충','바람'],'꽃가루는 곤충, 새, 바람, 물의 도움으로 옮겨져요.'],
 ['볼록 렌즈로 햇빛을 모으면 어떻게 될까요?','한 점에 모여 뜨거워진다',['빛이 퍼져 어두워진다','빛이 모두 사라진다'],'볼록 렌즈는 빛을 꺾어 한곳으로 모아요.'],
 ['햇빛이 프리즘을 지나면 어떻게 보일까요?','여러 가지 색으로 나뉜다',['검은색이 된다','하얀색 그대로다'],'햇빛에는 여러 가지 색의 빛이 섞여 있어요.'],
 ['빛이 물에서 공기로 나올 때 꺾이는 현상은?','굴절',['반사','흡수'],'그래서 물속에 있는 다리가 짧아 보여요.'],
 ['전구 두 개를 한 줄로 이어 연결하는 방법은?','직렬연결',['병렬연결','교차연결'],'직렬연결은 전구 하나를 빼면 다른 전구도 꺼져요.'],
 ['전류가 흐르는 전선 가까이 나침반을 두면?','바늘이 움직인다',['바늘이 녹는다','아무 변화가 없다'],'전류가 흐르면 전선 둘레에 자기장이 생겨요.'],
 ['전기 에너지를 주로 빛에너지로 바꾸는 것은?','전등',['선풍기','건전지'],'선풍기는 전기 에너지를 운동 에너지로 바꿔요.'],
 ['음식물을 소화하는 기관이 아닌 것은?','심장',['위','작은창자'],'심장은 혈액을 온몸으로 보내는 순환 기관이에요.'],
 ['숨을 쉴 때 산소를 받아들이고 이산화 탄소를 내보내는 기관은?','폐',['위','콩팥'],'폐는 호흡 기관이에요.'],
 ['혈액 속 노폐물을 걸러 오줌을 만드는 기관은?','콩팥',['간','폐'],'콩팥은 배설 기관이에요.'],
 ['뼈와 함께 몸을 움직이게 하는 것은?','근육',['혈액','폐'],'근육이 줄어들고 늘어나면서 뼈가 움직여요.'],
 ['여름이 겨울보다 더운 까닭은?','태양의 남중 고도가 높아서',['지구가 태양과 가까워서','낮이 짧아서'],'남중 고도가 높으면 같은 넓이가 받는 태양 에너지가 많아요.'],
 ['계절이 바뀌는 까닭은?','지구의 자전축이 기울어진 채 공전해서',['지구가 자전해서','달이 지구를 돌아서'],'자전축이 기울어져 있어 태양의 남중 고도가 달라져요.'],
 ['하루 동안 태양이 움직이는 것처럼 보이는 방향은?','동쪽에서 서쪽',['서쪽에서 동쪽','북쪽에서 남쪽'],'지구가 서쪽에서 동쪽으로 자전하기 때문이에요.'],
 ['산성 용액에 푸른색 리트머스 종이를 넣으면?','붉은색으로 변한다',['노란색으로 변한다','변하지 않는다'],'산성은 푸른 리트머스를 붉게, 염기성은 붉은 리트머스를 푸르게 바꿔요.']
];

EW6.push(...MORE.eng);GRAM.push(...MORE.gram);SCI.push(...MORE.sci);

/* ---------- 숫자 도우미 ---------- */
const gcd=(a,b)=>b?gcd(b,a%b):a;
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick1=a=>a[Math.floor(Math.random()*a.length)];
const fmt=x=>String(Math.round(x*1000)/1000);
const fr=(n,d)=>{const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):n+'/'+d};
const frv=s=>{const [n,d]=s.split('/').map(Number);return n/(d||1)};
function numOpts(ans,cands,unit){
  const r=v=>Math.round(v*1000)/1000;const s=[r(ans)];
  for(const c of shuffle(cands.map(r))){if(s.length>=3)break;if(c>0&&!s.includes(c))s.push(c)}
  const st=Math.max(1,Math.round(ans/10));let k=1;
  while(s.length<3){const c=r(ans+(k%2?1:-1)*Math.ceil(k/2)*st);if(c>0&&!s.includes(c))s.push(c);k++}
  return s.map(v=>fmt(v)+(unit||''));
}
function frOpts(list){
  const out=[];for(const f of list){if(out.length<3&&!out.some(o=>Math.abs(frv(o)-frv(f))<1e-9))out.push(f)}
  let k=1;while(out.length<3){const f=fr(Math.round(frv(list[0])*12)+k,12);if(!out.some(o=>Math.abs(frv(o)-frv(f))<1e-9))out.push(f);k++}
  return out;
}
const MATH={
 pct(){const B=pick1([200,300,400,500,600,800,1200]),P=pick1([10,20,25,30,40,50,75]),a=B*P/100;return{q:`${B}의 ${P}%는 얼마일까요?`,o:numOpts(a,[a*10,B-a,a+B/10]),ex:`${B} × ${P}/100 = ${a}`}},
 ratio(){const d=pick1([4,5,10,20,25]),n=ri(1,d-1),p=n*100/d;return{q:`비율 ${n}/${d}을(를) 백분율로 나타내면?`,o:numOpts(p,[p+10,p-5,n*10,p*2],'%'),ex:`${n}/${d} × 100 = ${p}%`}},
 propor(){let a=ri(2,9),b=ri(2,9);while(a===b)b=ri(2,9);const k=ri(2,6),c=a*k,x=b*k;return{q:`□에 알맞은 수는?\n${a} : ${b} = ${c} : □`,o:numOpts(x,[x+b,x-b,c+b-a,a*b]),ex:`${a} × ${k} = ${c} 이니까 ${b} × ${k} = ${x}`}},
 circle(){const r=pick1([2,3,4,5,6,10]),a=314*r*r/100;return{q:`반지름이 ${r}cm인 원의 넓이는?\n(원주율 3.14)`,o:numOpts(a,[3*r*r,314*2*r/100,314*r/100],'cm²'),ex:`${r} × ${r} × 3.14 = ${fmt(a)}cm²`}},
 circum(){const d=pick1([4,5,6,8,10,20]),a=314*d/100;return{q:`지름이 ${d}cm인 원의 원주는?\n(원주율 3.14)`,o:numOpts(a,[a*2,a/2,3*d],'cm'),ex:`${d} × 3.14 = ${fmt(a)}cm`}},
 vol(){const x=ri(2,9),y=ri(2,9),z=ri(2,9),a=x*y*z;return{q:`가로 ${x}cm, 세로 ${y}cm, 높이 ${z}cm인\n직육면체의 부피는?`,o:numOpts(a,[2*(x*y+y*z+z*x),x*y+z,a+x*y],'cm³'),ex:`${x} × ${y} × ${z} = ${a}cm³`}},
 cube(){const s=ri(2,7),a=6*s*s;return{q:`한 모서리가 ${s}cm인\n정육면체의 겉넓이는?`,o:numOpts(a,[s*s*s,4*s*s,s*s],'cm²'),ex:`${s} × ${s} × 6 = ${a}cm²`}},
 fdiv(){const d=ri(2,9),n=ri(1,d-1),k=ri(2,5),a=fr(n,d*k);return{q:`${n}/${d} ÷ ${k} = ?`,o:frOpts([a,fr(n*k,d),fr(n,d+k),fr(n+k,d*k)]),ex:`${n}/${d} × 1/${k} = ${a}`}},
 ffdiv(){const b=ri(2,9),d=ri(2,9),x=ri(1,b-1),c=ri(1,d-1),a=fr(x*d,b*c);return{q:`${x}/${b} ÷ ${c}/${d} = ?`,o:frOpts([a,fr(x*c,b*d),fr(b*c,x*d),fr(x*d+1,b*c)]),ex:`${x}/${b} × ${d}/${c} = ${a}`}},
 dmul(){const X=ri(2,49),Y=pick1([2,3,4,5,15,25]),a=X*Y/100;return{q:`${fmt(X/10)} × ${fmt(Y/10)} = ?`,o:numOpts(a,[a*10,a/10]),ex:`${X} × ${Y} = ${X*Y} → 소수점 두 자리: ${fmt(a)}`}},
 ddiv(){const k=ri(2,9),Y=ri(2,25),D=k*Y;return{q:`${fmt(D/10)} ÷ ${fmt(Y/10)} = ?`,o:numOpts(k,[k*10,k/10,k+1]),ex:`${fmt(D/10)} ÷ ${fmt(Y/10)} = ${D} ÷ ${Y} = ${k}`}},
 dist(){let a=ri(1,6),b=ri(a+1,9);while(gcd(a,b)>1){a=ri(1,6);b=ri(a+1,9)}const k=ri(2,8),T=(a+b)*k;return{q:`구슬 ${T}개를 ${a} : ${b}${b===3||b===6?'으로':'로'} 나누면\n적은 쪽은 몇 개일까요?`,o:numOpts(a*k,[b*k,T/2,a*k+a]),ex:`${T} × ${a}/${a+b} = ${a*k}개`}},
 box(){const x=ri(2,8),y=ri(2,8),z=ri(2,8),a=2*(x*y+y*z+z*x);return{q:`가로 ${x}cm, 세로 ${y}cm, 높이 ${z}cm인\n직육면체의 겉넓이는?`,o:numOpts(a,[x*y*z,a/2,a+2*x*y],'cm²'),ex:`(${x}×${y} + ${y}×${z} + ${z}×${x}) × 2 = ${a}cm²`}},
 sale(){const B=pick1([1000,2000,4000,5000,8000,10000]),P=pick1([10,20,25,30,40,50]),a=B*(100-P)/100;return{q:`${B}원짜리 물건을 ${P}% 할인하면\n얼마에 살 수 있을까요?`,o:numOpts(a,[B*P/100,a+B/10,a-B/10],'원'),ex:`${B} × ${100-P}/100 = ${a}원`}},
 diam(){const d=pick1([2,3,4,5,6,8,10,20]),L=fmt(314*d/100);return{q:`원주가 ${L}cm인 원의 지름은?\n(원주율 3.14)`,o:numOpts(d,[d*2,d/2,d+3],'cm'),ex:`${L} ÷ 3.14 = ${d}cm`}},
 prism(){const n=ri(3,8),nm=['삼','사','오','육','칠','팔'][n-3],t=pick1([['꼭짓점',n*2],['모서리',n*3],['면',n+2]]);return{q:`${nm}각기둥의 ${t[0]}${josa(t[0],'은','는')} 모두 몇 개일까요?`,o:numOpts(t[1],[n*2,n*3,n+2,n+1],'개'),ex:`밑면의 변이 ${n}개예요. ${t[0]==='꼭짓점'?`${n} × 2`:t[0]==='모서리'?`${n} × 3`:`${n} + 2`} = ${t[1]}개`}},
 pyra(){const n=ri(3,8),nm=['삼','사','오','육','칠','팔'][n-3],t=pick1([['꼭짓점',n+1],['모서리',n*2],['면',n+1]]);return{q:`${nm}각뿔의 ${t[0]}${josa(t[0],'은','는')} 모두 몇 개일까요?`,o:numOpts(t[1],[n*2,n+1,n+2,n*3],'개'),ex:`밑면의 변이 ${n}개예요. ${t[0]==='모서리'?`${n} × 2`:`${n} + 1`} = ${t[1]}개`}},
 dnat(){const k=ri(2,9),q=ri(11,69),D=k*q;return{q:`${fmt(D/10)} ÷ ${k} = ?`,o:numOpts(q/10,[q,q/100,q/10+1]),ex:`${D} ÷ ${k} = ${q} → ${fmt(D/10)} ÷ ${k} = ${fmt(q/10)}`}},
 map(){const k=pick1([1000,5000,10000,50000]),c=ri(2,9),m=c*k/100;return{q:`축척이 1 : ${k}인 지도에서 ${c}cm는\n실제로 몇 m일까요?`,o:numOpts(m,[m*10,m/10,m+k/100],'m'),ex:`${c} × ${k} = ${c*k}cm = ${m}m`}},
 avg(){const m=pick1([70,75,80,85,90]),d=pick1([5,10]),e=pick1([5,10]);const L=shuffle([m+d,m-d,m+e,m-e]);return{q:`시험 점수 ${L.join(', ')}점의\n평균은 몇 점일까요?`,o:numOpts(m,[m+5,m-5,m+10],'점'),ex:`(${L.join(' + ')}) ÷ 4 = ${m}점`}}
};
const MATH_T=Object.keys(MATH);
const VLABEL={mean:'낱말 뜻',word:'알맞은 낱말',idiom:'사자성어 뜻',idiomR:'뜻에 맞는 사자성어',idiomB:'사자성어 빈칸',prov:'속담',spell:'맞춤법',ant:'반대말',syn:'비슷한 말',
 pct:'백분율 계산',ratio:'비율',propor:'비례식',circle:'원의 넓이',circum:'원주',vol:'부피',cube:'겉넓이',fdiv:'분수 나눗셈',ffdiv:'분수÷분수',dmul:'소수 곱셈',ddiv:'소수 나눗셈',dist:'비례배분',avg:'평균',box:'직육면체 겉넓이',sale:'할인 계산',diam:'지름 구하기',prism:'각기둥',pyra:'각뿔',dnat:'소수÷자연수',map:'축척',
 e6m:'영어 낱말 뜻',e6w:'우리말을 영어로',e6g:'영어 문장',sci:'과학'};
const SIWOO={
 idiom:[...IDIOM4.map(([w,m])=>({id:'i:'+w,t:'idiom',w,m,base:'i'+w})),...IDIOM4.map(([w,m])=>({id:'r:'+w,t:'idiomR',w,m,base:'i'+w})),...IDIOM4.map(([w,m])=>({id:'b:'+w,t:'idiomB',w,m,base:'i'+w})),...PROV.map(([w,m])=>({id:'p:'+w,t:'prov',w,m,base:'p'+w}))],
 word:[...VOCAB.map(([w,m])=>({id:'m:'+w,t:'mean',w,m,base:w})),...VOCAB.map(([w,m])=>({id:'w:'+w,t:'word',w,m,base:w})),...SPELL.map(([q,a,o,ex])=>({id:'s:'+a,t:'spell',q,a,o,ex,base:a})),...ANT.map(([w,m])=>({id:'a:'+w,t:'ant',w,m,base:w})),...SYN.map(([w,m])=>({id:'y:'+w,t:'syn',w,m,base:w}))],
 math:MATH_T.map(t=>({id:'g:'+t,t,gen:true,base:'g:'+t})),
 eng6:[...EW6.map(([w,m])=>({id:'em:'+w,t:'e6m',w,m,base:'e'+w})),...EW6.map(([w,m])=>({id:'ew:'+w,t:'e6w',w,m,base:'e'+w})),...GRAM.map(([q,a,o,ex])=>({id:'eg:'+q,t:'e6g',q,a,o,ex,base:'g'+q}))],
 sci:SCI.map(([q,a,o,ex])=>({id:'c:'+q,t:'sci',q,a,o,ex,base:'c'+q}))
};
const sample=(arr,n)=>shuffle(arr.slice()).slice(0,n);
const sayText=q=>q.replace(/\(\s*\)/g,'빈칸').replace(/□/g,'빈칸').replace(/\n/g,' ');
function cardQ(it){
  let q,ans,opts,ex,head,say;const t=it.t;
  if(t==='mean'||t==='idiom'||t==='prov'){const bank=t==='mean'?VOCAB:t==='idiom'?IDIOM4:PROV;q=`'${it.w}'의 뜻은?`;ans=it.m;opts=[ans,...sample(bank.filter(x=>x[0]!==it.w).map(x=>x[1]),2)];head=it.w;ex=it.m}
  else if(t==='word'||t==='idiomR'){const bank=t==='word'?VOCAB:IDIOM4;q=`"${it.m}"\n이런 뜻을 가진 ${t==='word'?'낱말은':'사자성어는'}?`;ans=it.w;opts=[ans,...sample(bank.filter(x=>x[0]!==it.w).map(x=>x[0]),2)];head=it.w;ex=it.m}
  else if(t==='idiomB'){const k=Math.floor(Math.random()*4),ch=it.w[k];q=`빈칸에 알맞은 글자는?\n${it.w.slice(0,k)}□${it.w.slice(k+1)}\n(${it.m})`;ans=ch;opts=[ch,...sample([...new Set(IDIOM4.map(x=>x[0][k]))].filter(c=>c!==ch),2)];head=it.w;ex=it.m}
  else if(t==='spell'||t==='e6g'||t==='sci'){q=t==='spell'?`바르게 쓴 것은?\n${it.q}`:it.q;ans=it.a;opts=[it.a,...[].concat(it.o)];head=it.a;ex=it.ex;if(t==='e6g'){head=it.q.replace('___',it.a);say=[[it.q.replace('___','blank'),'en']]}}
  else if(t==='e6m'){q=`'${it.w}'의 뜻은?`;ans=it.m;opts=[ans,...sample(EW6.filter(x=>x[0]!==it.w).map(x=>x[1]),2)];head=it.w;ex=`${it.w} = ${it.m}`;say=[[it.w,'en'],['의 뜻은?','ko']]}
  else if(t==='e6w'){q=`'${it.m}'${josa(it.m,'을','를')} 영어로 하면?`;ans=it.w;opts=[ans,...sample(EW6.filter(x=>x[0]!==it.w).map(x=>x[0]),2)];head=it.w;ex=`${it.m} = ${it.w}`}
  else{const bank=t==='ant'?ANT:SYN;q=t==='ant'?`'${it.w}'의 반대말은?`:`'${it.w}'${josa(it.w,'과','와')} 뜻이 비슷한 말은?`;ans=it.m;
    const pool=ANT.concat(SYN).flat().filter(x=>x!==it.w&&x!==it.m&&!bank.some(p=>p.includes(it.w)&&p.includes(x))&&!SYN.some(p=>p.includes(it.m)&&p.includes(x))&&!SYN.some(p=>p.includes(it.w)&&p.includes(x)));
    opts=[ans,...sample(pool,2)];head=it.w;ex=t==='ant'?`${it.w} ↔ ${it.m}`:`${it.w} ≈ ${it.m}`}
  return{k:'g',mode:'card',item:it,q,ans,opts:shuffle(opts),ex,head,key:'V:'+t,label:VLABEL[t],say:say||[[sayText(q),'ko']]};
}
function genQ(it){
  const g=MATH[it.t]();
  return{k:'g',mode:'card',item:it,q:g.q,ans:g.o[0],opts:shuffle(g.o.slice()),ex:g.ex,head:g.o[0],key:'V:'+it.t,label:'수학 · '+VLABEL[it.t],say:[[sayText(g.q),'ko']]};
}

/* ---------- 틀렸을 때 힌트 ---------- */
const MHINT={pct:'백분율은 100으로 나눈 다음 곱해요. 기준량 × (백분율 ÷ 100)이에요.',ratio:'비율에 100을 곱하면 백분율이 돼요.',propor:'앞의 수가 몇 배가 되었는지 먼저 찾아봐요.',circle:'원의 넓이 = 반지름 × 반지름 × 3.14',circum:'원주 = 지름 × 3.14',vol:'부피 = 가로 × 세로 × 높이',cube:'똑같은 정사각형 면이 6개 있어요.',
 fdiv:'나누는 수를 분모에 곱해요. ÷ 3은 × 1/3과 같아요.',ffdiv:'나누는 분수의 분모와 분자를 뒤집어 곱해요.',dmul:'자연수처럼 곱한 다음, 소수점 아래 자리 수를 더해서 찍어요.',ddiv:'두 수에 똑같이 10을 곱하면 자연수 나눗셈이 돼요.',dist:'전체를 (앞 수 + 뒤 수)로 나눈 것이 한 묶음이에요.',avg:'모두 더한 다음 개수로 나눠요.',
 box:'서로 다른 세 면의 넓이를 더하고 2를 곱해요.',sale:'할인하고 남은 비율은 100%에서 할인율을 뺀 값이에요.',diam:'원주 ÷ 3.14 = 지름',prism:'밑면이 위아래로 2개예요. 옆면은 밑면의 변의 수만큼 있어요.',pyra:'밑면은 1개, 뾰족한 꼭짓점도 1개예요.',dnat:'자연수처럼 나눈 다음 소수점 자리를 맞춰요.',map:'지도 길이에 축척을 곱하고, 100cm = 1m로 바꿔요.'};
const YHINT={group:'한 묶음씩 더해 봐!',mul:'똑같은 수를 여러 번 더해 봐!',mulw:'하나에 몇 개씩 있는지 보고, 그 수만큼 더해 봐!',spell:'소리를 다시 듣고 글자를 하나씩 읽어 봐!',sent:'아는 낱말을 먼저 찾아봐!',count:'손가락으로 하나씩 짚으면서 세어 봐!',read:'',next:'하나씩 커지고 있어!',big:'더 나중에 세는 수가 큰 수야!',more:'하나 더 세어 봐!',shape:'뾰족한 곳이 몇 개인지 세어 봐!',add:'낱개끼리 먼저 더해 봐!',sub:'앞의 수에서 거꾸로 세어 봐!',ten:'10개 묶음은 십, 이십, 삼십으로 세어 봐!',big3:'앞에 있는 숫자부터 비교해 봐!',skip:'똑같은 수만큼 커지고 있어!',clock:'짧은 바늘이 가리키는 숫자를 봐!',
 abc:'모양이 닮은 글자를 찾아봐!',pic:'소리를 다시 듣고 첫 글자를 찾아봐!',first:'첫소리를 잘 들어 봐!',listen:'소리를 다시 듣고 그림을 찾아봐!'};
const chosung=w=>[...w].map(c=>{const n=c.charCodeAt(0);return n>=0xAC00&&n<=0xD7A3?CHO[dec(c).cho]:c}).join('');
function hintText(Q){
  const it=Q.item||{},t=it.t;
  if(Q.k==='h'){const f=Q.item.w[0];return`첫 글자는 ${f}! 천천히 들어 봐.`}
  if(Q.young)return YHINT[t]||'';
  if(it.gen)return MHINT[t]||'';
  if(t==='word'||t==='idiomR'||t==='ant'||t==='syn')return`첫소리 힌트: ${chosung(Q.ans)}`;
  if(t==='mean'||t==='idiom'||t==='prov'||t==='e6m')return`뜻이 '${Q.ans.slice(0,Math.max(1,Math.min(5,Math.ceil(Q.ans.length/3))))}…'(으)로 시작해요.`;
  if(t==='idiomB')return`빈칸 글자의 첫소리는 ${chosung(Q.ans)}이에요.`;
  if(t==='e6w')return`'${Q.ans[0]}'로 시작하고 ${Q.ans.length}글자예요.`;
  const m=(Q.ex||'').split(Q.ans).join('○○');return m||'문제를 천천히 다시 읽어 봐요.';
}

function showAnswer(Q){ // 틀렸을 때 정답과 풀이를 보여 줘요
  let h=$('hintBox');if(!h){h=document.createElement('div');h.id='hintBox';$('bubble').appendChild(h)}
  const ex=Q.k==='g'?(Q.ex||(Q.head&&Q.head!==Q.ans?Q.head:'')):'';h.textContent=`💡 정답은 ${Q.ans}${ex&&ex!==Q.ans?` · ${ex}`:''}`;
}

/* ---------- 연우·린우 숫자, 영어 ---------- */
const CNT_E=['🍎','⭐','🐟','🚗','🍓','🐥','🎈','🍪','🌸','🐞'];
const NATIVE=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열'];
const SINO=['영','일','이','삼','사','오','육','칠','팔','구','십'];
const sino=n=>{if(n<=10)return SINO[n];const t=Math.floor(n/10),o=n%10;return (t>1?SINO[t]:'')+'십'+(o?SINO[o]:'')};
function ints(ans,cands,count,min,max){
  const s=new Set([ans]);for(const c of shuffle(cands.slice()))if(s.size<count&&c!==ans&&c>=min&&c<=max)s.add(c);
  let g=0;while(s.size<count&&g++<60){const c=ans+pick1([-3,-2,-1,1,2,3]);if(c>=min&&c<=max)s.add(c)}
  for(let c=min;s.size<count;c++)s.add(c);
  return [...s].map(String);
}
const bigT=t=>`<div class="gpic txt">${t}</div>`;
const NUM={
 count(){const n=ri(1,10),e=pick1(CNT_E);return{label:'수 세기',pic:`<div class="cnt">${Array(n).fill(`<span>${e}</span>`).join('')}</div>`,q:'몇 개일까요?',opts:ints(n,[],2,1,10),ans:String(n),head:String(n),ex:`${NATIVE[n]}, ${n}개`,say:[['하나씩 세어 봐! 몇 개일까?','ko']],sayOk:[[`맞아! ${NATIVE[n]}! ${n}개야!`,'ko']]}},
 read(){const n=ri(1,10),w=sino(n);return{label:'숫자 찾기',pic:bigT('🔊'),q:'',opts:ints(n,[],2,1,10),ans:String(n),head:String(n),ex:`${w} · ${NATIVE[n]}`,say:[[`숫자 ${w}! ${w}${josa(w,'을','를')} 찾아 줘!`,'ko']],sayOk:[[`딩동댕! 숫자 ${w}!`,'ko']]}},
 next(){const s=ri(1,7),seq=[s,s+1,s+2],a=s+3;return{label:'다음 숫자',pic:bigT(seq.join(' ')+' ?'),q:'',opts:ints(a,[],2,1,10),ans:String(a),head:[...seq,a].join(' '),ex:'하나씩 커져요',say:[[`${seq.map(sino).join(', ')}, 다음은 뭘까?`,'ko']],sayOk:[[`맞아! ${[...seq,a].map(sino).join(', ')}!`,'ko']]}},
 big(){const a=ri(1,10);let b=ri(1,10);while(b===a)b=ri(1,10);const m=Math.max(a,b),w=sino(m);return{label:'큰 수',pic:'',q:'더 큰 숫자는?',opts:[String(a),String(b)],ans:String(m),head:String(m),ex:`${m} > ${Math.min(a,b)}`,say:[['더 큰 숫자를 골라 줘!','ko']],sayOk:[[`맞아! ${w}${josa(w,'이','가')} 더 커!`,'ko']]}},
 add(){const two=Math.random()<.3,a=two?ri(1,5)*10+ri(0,5):ri(12,49),b=two?ri(1,3)*10+ri(0,4):ri(3,9),s=a+b,wa=sino(a),wb=sino(b);return{label:'더하기',pic:bigT(`${a} + ${b} = ?`),q:'',opts:ints(s,[s+1,s-1,s+10,s-10],3,0,99),ans:String(s),head:`${a} + ${b} = ${s}`,ex:'',say:[[`${wa} 더하기 ${wb}${josa(wb,'은','는')}?`,'ko']],sayOk:[[`딩동댕! ${wa} 더하기 ${wb}${josa(wb,'은','는')} ${sino(s)}!`,'ko']]}},
 sub(){const a=ri(13,45),b=ri(3,9),d=a-b,wa=sino(a),wb=sino(b);return{label:'빼기',pic:bigT(`${a} − ${b} = ?`),q:'',opts:ints(d,[d+1,d-1,d+2,d+10],3,0,99),ans:String(d),head:`${a} − ${b} = ${d}`,ex:'',say:[[`${wa} 빼기 ${wb}${josa(wb,'은','는')}?`,'ko']],sayOk:[[`딩동댕! ${wa} 빼기 ${wb}${josa(wb,'은','는')} ${sino(d)}!`,'ko']]}},
 // 간단한 곱하기: 묶어 세기, 2~5단, 생활 속 곱하기
 group(){const g=ri(2,5),n=ri(2,4),a=g*n,e=pick1(CNT_E);return{label:'묶어 세기',pic:`<div class="bundle grp">${Array(n).fill(`<span>${e.repeat(g)}</span>`).join('')}</div>`,q:`${g}개씩 ${n}묶음은?`,opts:ints(a,[a+g,a-g,a+1,a-1],3,1,99),ans:String(a),head:`${g} × ${n} = ${a}`,ex:Array(n).fill(g).join(' + ')+` = ${a}`,say:[[`${g}개씩 ${n}묶음은 모두 몇 개일까?`,'ko']],sayOk:[[`딩동댕! ${sino(g)} 곱하기 ${sino(n)}${josa(sino(n),'은','는')} ${sino(a)}!`,'ko']]}},
 mul(){const g=ri(2,5),n=ri(2,9),a=g*n,wn=sino(n);return{label:'곱하기',pic:bigT(`${g} × ${n} = ?`),q:'',opts:ints(a,[a+g,a-g,a+1,a-1],3,1,99),ans:String(a),head:`${g} × ${n} = ${a}`,ex:`${g}씩 ${n}번 더해요`,say:[[`${sino(g)} 곱하기 ${wn}${josa(wn,'은','는')}?`,'ko']],sayOk:[[`딩동댕! ${sino(g)} 곱하기 ${wn}${josa(wn,'은','는')} ${sino(a)}!`,'ko']]}},
 mulw(){const [e,w,u,k,x]=pick1([['🐶','강아지','마리',4,'다리는'],['🦆','오리','마리',2,'다리는'],['🚗','자동차','대',4,'바퀴는'],['🚲','두발자전거','대',2,'바퀴는'],['✋','한 손','개',5,'손가락은']]),n=ri(2,5),a=k*n,q=w==='한 손'?`손 ${n}개의 손가락은 모두 몇 개?`:`${w} ${n}${u}의 ${x} 모두 몇 개?`;return{label:'생활 속 곱하기',pic:`<div class="bundle">${e.repeat(n)}</div>`,q,opts:ints(a,[a+k,a-k,a+1,k+n],3,1,99),ans:String(a),head:`${k} × ${n} = ${a}`,ex:`${k}씩 ${n}번 더해요`,say:[[q,'ko']],sayOk:[[`딩동댕! ${sino(k)} 곱하기 ${sino(n)}${josa(sino(n),'은','는')} ${sino(a)}!`,'ko']]}},
 ten(){const t=ri(3,9),o=ri(1,9),n=t*10+o;return{label:'묶음과 낱개',pic:`<div class="bundle">${'🔟'.repeat(t)} ${'🟡'.repeat(o)}</div>`,q:`10개씩 묶음 ${t}개와\n낱개 ${o}개는?`,opts:ints(n,[o*10+t,t+o,n+10,n-10],3,1,99),ans:String(n),head:String(n),ex:`10이 ${t}개, 1이 ${o}개`,say:[[`10개씩 묶음 ${t}개와 낱개 ${o}개는 얼마일까?`,'ko']],sayOk:[[`딩동댕! ${sino(n)}!`,'ko']]}},
 big3(){const s=new Set();while(s.size<3)s.add(ri(10,99));const a=[...s],m=Math.max(...a),w=sino(m);return{label:'가장 큰 수',pic:'',q:'가장 큰 수는?',opts:a.map(String),ans:String(m),head:String(m),ex:'십의 자리부터 비교해요',say:[['가장 큰 수를 골라 줘!','ko']],sayOk:[[`맞아! ${w}${josa(w,'이','가')} 가장 커!`,'ko']]}},
 skip(){const st=pick1([2,3,4,5,10]),s=st*ri(1,3),seq=[s,s+st,s+2*st],a=s+3*st;return{label:`${st}씩 뛰어 세기`,pic:bigT(seq.join(', ')+', ?'),q:'',opts:ints(a,[a+1,a-1,a+st],3,1,100),ans:String(a),head:[...seq,a].join(', '),ex:`${st}씩 커져요`,say:[[`${sino(st)}씩 뛰어 세기! ${seq.map(sino).join(', ')}, 다음은?`,'ko']],sayOk:[[`딩동댕! ${sino(a)}!`,'ko']]}}
,
 more(){const n=ri(1,8),e=pick1(CNT_E),a=n+1;return{label:'하나 더',pic:`<div class="cnt">${Array(n).fill(`<span>${e}</span>`).join('')}<span class="plus">➕${e}</span></div>`,q:'하나 더 오면?',opts:ints(a,[n],2,1,10),ans:String(a),head:String(a),ex:`${n} 다음은 ${a}`,say:[[`${NATIVE[n]}에서 하나가 더 오면 몇 개일까?`,'ko']],sayOk:[[`맞아! ${NATIVE[a]}! ${a}개야!`,'ko']]}},
 shape(){const s=pick1([['동그라미','⚪',0],['세모','🔺',3],['네모','🟦',4],['별','⭐',5],['하트','❤️',0]]),L=[['동그라미','⚪'],['세모','🔺'],['네모','🟦'],['별','⭐'],['하트','❤️']];return{label:'모양 찾기',pic:bigT('🔊'),q:s[0],opts:[s[1],...sample(L.filter(x=>x[0]!==s[0]).map(x=>x[1]),1)],ans:s[1],head:s[1],ex:s[0],say:[[`${s[0]} 모양을 찾아 줘!`,'ko']],sayOk:[[`딩동댕! ${s[0]}!`,'ko']]}},
 clock(){const h=ri(1,12),half=Math.random()<.4,t=half?`${h}시 30분`:`${h}시`,H=n=>['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두'][n],o=[t];while(o.length<3){const x=ri(1,12),y=half?`${x}시 30분`:`${x}시`;if(!o.includes(y))o.push(y)}
  const a=(h%12+(half?.5:0))*30,b=half?180:0,hand=(d,l,w,c)=>`<line x1="50" y1="50" x2="${50+Math.sin(d*Math.PI/180)*l}" y2="${50-Math.cos(d*Math.PI/180)*l}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return{label:'시계 보기',pic:`<svg class="clk" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fffdf6" stroke="#ff9f3e" stroke-width="6"/>${Array.from({length:12},(_,i)=>`<text x="${50+Math.sin((i+1)*Math.PI/6)*35}" y="${54-Math.cos((i+1)*Math.PI/6)*35}" text-anchor="middle" font-size="11">${i+1}</text>`).join('')}${hand(b,31,4,'#4ea8ff')}${hand(a,20,6,'#ff5a5f')}<circle cx="50" cy="50" r="4" fill="#24304a"/></svg>`,q:'몇 시일까요?',opts:o,ans:t,head:t,ex:'',say:[['시계를 봐! 몇 시일까?','ko']],sayOk:[[`딩동댕! ${H(h)} 시${half?' 삼십 분':''}!`,'ko']]}}
};
const NLABEL={group:'묶어 세기',mul:'곱하기',mulw:'생활 속 곱하기',more:'하나 더',shape:'모양 찾기',clock:'시계 보기',count:'수 세기',read:'숫자 찾기',next:'다음 숫자',big:'큰 수',add:'더하기',sub:'빼기',ten:'묶음과 낱개',big3:'가장 큰 수',skip:'뛰어 세기'};
const RIN_NUM=['count','read','next','big','more','shape'],YEON_NUM=['group','mul','mulw','add','sub','ten','big3','skip','clock'];
const EW=[['cat','🐱','고양이'],['dog','🐶','강아지'],['pig','🐷','돼지'],['cow','🐮','소'],['duck','🦆','오리'],['fish','🐟','물고기'],['frog','🐸','개구리'],['bear','🐻','곰'],['lion','🦁','사자'],['bee','🐝','벌'],
 ['egg','🥚','달걀'],['apple','🍎','사과'],['banana','🍌','바나나'],['cake','🍰','케이크'],['milk','🥛','우유'],['sun','☀️','해'],['moon','🌙','달'],['star','⭐','별'],['tree','🌳','나무'],['car','🚗','자동차'],
 ['bus','🚌','버스'],['ball','⚽','공'],['book','📕','책'],['hat','👒','모자'],['cup','☕','컵'],['bed','🛏️','침대'],['key','🔑','열쇠'],['box','📦','상자'],['fox','🦊','여우'],['ant','🐜','개미'],
 ['owl','🦉','부엉이'],['bird','🐦','새'],['bag','🎒','가방'],['rain','🌧️','비'],['hand','✋','손'],['nose','👃','코']];
EW.push(...MORE_EW);
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
// 짧은 영어 문장: 문장, 뜻, 틀린 뜻 두 개
const ESENT=[['I am hungry.','배고파','졸려','신나'],['I am happy.','행복해','슬퍼','추워'],['Sit down.','앉아','일어나','달려'],['Stand up.','일어나','앉아','누워'],['Open the door.','문 열어','문 닫아','불 켜'],['Good night.','잘 자','안녕','고마워'],['Thank you.','고마워','미안해','잘 가'],['I like dogs.','개가 좋아','개가 무서워','새가 좋아'],['It is cold.','추워','더워','배고파'],["Let's go!",'가자!','멈춰!','먹자!'],['I love you.','사랑해','미안해','배불러'],['I can swim.','수영할 수 있어','노래할 수 있어','날 수 있어']];
const ENG={
 abc(){const L=pick1(ABC),l=L.toLowerCase();return{label:'대문자·소문자',pic:bigT(L),q:'짝꿍 소문자는?',opts:[l,...sample(ABC.map(c=>c.toLowerCase()).filter(c=>c!==l),2)],ans:l,head:`${L} ${l}`,ex:'대문자와 소문자는 짝꿍이에요',say:[['이 글자는','ko'],[L,'en'],['짝꿍 소문자를 찾아 줘!','ko']],sayOk:[['딩동댕!','ko'],[`${L}.`,'en']]}},
 pic(){const [w,e,k]=pick1(EW);return{label:'그림 낱말',pic:`<div class="gpic">${e}</div>`,q:'영어로 뭘까요?',opts:[w,...sample(EW.filter(x=>x[0]!==w).map(x=>x[0]),2)],ans:w,head:w,ex:`${k} = ${w}`,say:[[w,'en'],['영어로 어떻게 쓸까?','ko']],sayOk:[['딩동댕!','ko'],[w,'en'],[`${k}!`,'ko']]}},
 first(){const [w,e,k]=pick1(EW),f=w[0];return{label:'첫 글자',pic:`<div class="gpic">${e}</div>${bigT('_'+w.slice(1))}`,q:'',opts:[f,...sample('abcdefghijklmnoprstuw'.split('').filter(c=>c!==f),2)],ans:f,head:w,ex:`${k} = ${w}`,say:[[w,'en'],['첫 글자는 뭘까?','ko']],sayOk:[['딩동댕!','ko'],[w,'en']]}}
,
 listen(){const [w,e,k]=pick1(EW);return{label:'듣고 찾기',pic:bigT('🔊'),q:'들리는 낱말은?',opts:[e,...sample(EW.filter(x=>x[0]!==w&&x[1]!==e).map(x=>x[1]),2)],ans:e,head:`${e} ${w}`,ex:`${k} = ${w}`,say:[[w,'en'],['무슨 그림일까?','ko']],sayOk:[['딩동댕!','ko'],[w,'en'],[`${k}!`,'ko']]}}
,
 spell(){const [w,e,k]=pick1(EW.filter(x=>x[0].length>=4)),i=ri(1,w.length-2),bad=new Set(),V='aeiou',C='bdlmnprst',set=V.includes(w[i])?V:C;while(bad.size<2){const c=pick1([...set]);if(c!==w[i])bad.add(w.slice(0,i)+c+w.slice(i+1))}return{label:'바른 철자',pic:`<div class="gpic">${e}</div>`,q:'바르게 쓴 것은?',opts:[w,...bad],ans:w,head:w,ex:`${k} = ${w}`,say:[[w,'en'],['바르게 쓴 것을 찾아 줘!','ko']],sayOk:[['딩동댕!','ko'],[w,'en'],[`${k}!`,'ko']]}},
 sent(){const [t,a,...o]=pick1(ESENT);return{label:'영어 문장',pic:bigT('🔊'),q:t,opts:[a,...o],ans:a,head:t,ex:a,say:[[t,'en'],['무슨 뜻일까?','ko']],sayOk:[['딩동댕!','ko'],[t,'en'],[a,'ko']]}}
};
const ELABEL={spell:'바른 철자',sent:'영어 문장',listen:'듣고 찾기',abc:'대문자·소문자',pic:'그림 낱말',first:'첫 글자'};
function youngQ(p,it){
  const g=(it.sub==='num'?NUM:ENG)[it.t]();
  return{k:'g',mode:'fruit',young:true,item:it,label:g.label,pic:g.pic||'',q:g.q||'',ans:g.ans,opts:shuffle(g.opts.slice()),ex:g.ex||'',head:g.head,key:(it.sub==='num'?'N:':'E:')+it.t,say:g.say,sayOk:g.sayOk};
}

/* ---------- 아이별 과목 ---------- */
const KIND=p=>p.id==='siwoo'?'siwoo':p.id==='yeonwoo'?'yeonwoo':'rinwoo';
const SUBJ={
 rinwoo:[['hangul','한글','ㄱㄴ','첫소리 찾기'],['num','숫자','123','1부터 10까지'],['mix','섞어서','🎲','한글과 숫자']],
 yeonwoo:[['hangul','한글','가나','글자와 받침'],['num','숫자','✖️','더하기·빼기·곱하기'],['eng','영어','ABC','낱말·짧은 문장'],['mix','섞어서','🎲','모두 조금씩']],
 siwoo:[['idiom','사자성어','📜','사자성어·속담'],['word','낱말','📖','낱말·맞춤법'],['math','수학','📐','초6 수학'],['eng6','영어','🌍','낱말·문장'],['sci','과학','🔬','초6 과학'],['mix','섞어서','🎲','모두 조금씩']]
};

/* ---------- 몬스터 그림 (3D가 안 되는 기기에서 쓰는 2D 그림) ---------- */
const specOf=i=>BOSSES[i]||MONS[+i]||MONS[0];
function monSVG(i,locked,wear,st){
  const isBoss=!!BOSSES[i],m=Object.assign({x:'boss'},specOf(i));
  if(M3D.ok)return `<div class="mon m3 idle" data-i="${i}" data-st="${isBoss?1:st||0}" data-wear="${(wear||[]).join(',')}"${locked?' data-egg="1"':''}></div>`;const c=locked?'#9aa7bd':m.c,b=locked?'#c9d2e0':m.b;
  const ex={
    horn:`<path d="M100 8 L114 44 L86 44Z" fill="#ffd23f" stroke="#24304a" stroke-width="4" stroke-linejoin="round"/>`,
    ears:`<path d="M48 62 L40 16 L84 42Z" fill="${c}" stroke="#24304a" stroke-width="4" stroke-linejoin="round"/><path d="M152 62 L160 16 L116 42Z" fill="${c}" stroke="#24304a" stroke-width="4" stroke-linejoin="round"/>`,
    spikes:`<path d="M60 48 L66 14 L84 40 L100 6 L116 40 L134 14 L140 48Z" fill="#ffd23f" stroke="#24304a" stroke-width="4" stroke-linejoin="round"/>`,
    antenna:`<path d="M80 36 Q70 16 58 12 M120 36 Q130 16 142 12" stroke="#24304a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="56" cy="12" r="9" fill="#ffd23f" stroke="#24304a" stroke-width="4"/><circle cx="144" cy="12" r="9" fill="#ffd23f" stroke="#24304a" stroke-width="4"/>`,
    leaf:`<path d="M100 34 Q98 20 100 12" stroke="#2f8a2a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 16 Q120 -2 140 12 Q120 30 100 16Z M100 16 Q80 -2 62 10 Q80 28 100 16Z" fill="#5cc93e" stroke="#24304a" stroke-width="3.5" stroke-linejoin="round"/>`,
    crown:`<path d="M70 40 L72 12 L88 28 L100 6 L112 28 L128 12 L130 40Z" fill="#ffd23f" stroke="#24304a" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="24" r="5" fill="#4ea8ff"/>`,
    boss:`<path d="M56 54 L34 6 L82 38Z M144 54 L166 6 L118 38Z" fill="#ffd23f" stroke="#24304a" stroke-width="4" stroke-linejoin="round"/>`
  }[m.x];
  const eyes=m.eyes===1
   ?`<g class="neye"><circle cx="100" cy="88" r="27" fill="#fff" stroke="#24304a" stroke-width="4"/><circle cx="104" cy="92" r="13" fill="#24304a"/><circle cx="109" cy="86" r="5" fill="#fff"/></g><path class="heye" d="M76 92 Q100 66 124 92" stroke="#24304a" stroke-width="7" fill="none" stroke-linecap="round"/>`
   :`<g class="neye"><circle cx="74" cy="88" r="19" fill="#fff" stroke="#24304a" stroke-width="4"/><circle cx="126" cy="88" r="19" fill="#fff" stroke="#24304a" stroke-width="4"/><circle cx="77" cy="91" r="9" fill="#24304a"/><circle cx="129" cy="91" r="9" fill="#24304a"/><circle cx="80" cy="87" r="3.5" fill="#fff"/><circle cx="132" cy="87" r="3.5" fill="#fff"/></g><path class="heye" d="M58 92 Q74 74 90 92 M110 92 Q126 74 142 92" stroke="#24304a" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if(locked) return `<svg viewBox="0 0 200 200" aria-hidden="true">${eggSVG(c,b,true)}</svg>`;
  return `<svg class="mon idle" viewBox="0 0 200 200" aria-hidden="true">
   <ellipse cx="100" cy="190" rx="62" ry="8" fill="#0002"/>
   ${ex}
   <ellipse class="arm" cx="28" cy="122" rx="12" ry="20" fill="${c}" stroke="#24304a" stroke-width="4" transform="rotate(20 28 122)"/>
   <ellipse class="arm" cx="172" cy="122" rx="12" ry="20" fill="${c}" stroke="#24304a" stroke-width="4" transform="rotate(-20 172 122)"/>
   <ellipse cx="72" cy="180" rx="20" ry="11" fill="${c}" stroke="#24304a" stroke-width="4"/>
   <ellipse cx="128" cy="180" rx="20" ry="11" fill="${c}" stroke="#24304a" stroke-width="4"/>
   <path d="M100 32 C152 32 176 76 176 120 C176 164 146 184 100 184 C54 184 24 164 24 120 C24 76 48 32 100 32Z" fill="${c}" stroke="#24304a" stroke-width="5"/>
   <ellipse cx="100" cy="146" rx="48" ry="32" fill="${b}"/>
   ${eyes}
   ${isBoss?'<path class="brow" d="M64 54 L100 68 L136 54" stroke="#24304a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':''}
   <circle cx="52" cy="118" r="9" fill="#ff8fa3" opacity=".7"/><circle cx="148" cy="118" r="9" fill="#ff8fa3" opacity=".7"/>
   <g class="mouth"><ellipse class="mt" cx="100" cy="138" rx="36" ry="26" fill="#7a1f2b" stroke="#24304a" stroke-width="4"/><ellipse cx="100" cy="152" rx="20" ry="9" fill="#ff6b81"/><rect x="82" y="113" width="12" height="11" rx="2" fill="#fff"/><rect x="106" y="113" width="12" height="11" rx="2" fill="#fff"/></g>
  </svg>`;
}
function eggSVG(c,b,q){
  return `<ellipse cx="100" cy="192" rx="50" ry="7" fill="#0002"/><path d="M100 22 C[REDACTED-PAN] C168 170 138 190 100 190 C62 190 32 170 32 132 C32 100 54 22 100 22Z" fill="${b}" stroke="#24304a" stroke-width="5"/><circle cx="76" cy="96" r="12" fill="${c}"/><circle cx="124" cy="128" r="16" fill="${c}"/><circle cx="84" cy="156" r="9" fill="${c}"/>${q?'<text x="100" y="130" text-anchor="middle" font-size="56" font-family="Jua,sans-serif" fill="#24304a">?</text>':''}`;
}
// 도감과 열매에 쓰는 작은 그림: 3D로 한 번 그려서 붙임
const monPic=(i,st,wear)=>M3D.ok?`<canvas class="th" data-k="m|${i}|${st||0}|${(wear||[]).join(',')}"></canvas>`:monSVG(i,false,[],st);
const eggPic=i=>M3D.ok?`<canvas class="th egg" data-k="e|${i}"></canvas>`:`<svg class="egg" viewBox="0 0 200 200">${eggSVG(specOf(i).c,specOf(i).b,false)}</svg>`;
const myMon=p=>monSVG(p.active,false,p.wear,stageOf(p.mfeeds[p.active]||0));
const monName=(i,st)=>(MONS[i].n2||[])[st||0]||MONS[i].name;
const fruitColors=[['#ff5a5f','#c9323a'],['#ff9f1c','#d1760a'],['#8e5cf7','#6233c4'],['#28b463','#1b8749']];
function fruitSVG(k){if(M3D.ok)return `<canvas class="th" data-k="f|${k%6}"></canvas>`;const [a,d]=fruitColors[k%4];
  return `<svg viewBox="0 0 100 112" aria-hidden="true"><path d="M50 16 Q48 6 54 0" stroke="#6b4a2b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 10 Q70 -2 82 8 Q70 22 52 10Z" fill="#5cc93e" stroke="#24304a" stroke-width="3"/><circle cx="50" cy="64" r="46" fill="${a}" stroke="#24304a" stroke-width="4"/><path d="M50 18 A46 46 0 0 1 96 64 A46 46 0 0 1 50 110" fill="${d}" opacity=".35"/><ellipse cx="32" cy="42" rx="10" ry="6" fill="#fff" opacity=".6" transform="rotate(-30 32 42)"/></svg>`}

/* ---------- 저장 ---------- */
const KEY='monster-hangul-v1';
const newPlayer=(id,name,level,age)=>({id,name,age,level,fed:0,active:0,mfeeds:[0,0,0,0,0,0],stats:{},days:{},notes:[],coins:0,items:[],wear:[],stamps:[],furn:[],room:[],zone:'forest',wins:{},review:{},battleLv:1,wrote:{}});
const DEFAULTS=()=>[newPlayer('siwoo','시우',5,'초6'),newPlayer('yeonwoo','연우',4,'7살'),newPlayer('rinwoo','린우',1,'6살')];
let S;
function load(){
  let old=null;
  try{old=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){old=null}
  if(old&&(old.v===2||old.v===3)&&Array.isArray(old.players)) S=old;
  else{
    S={v:2,players:DEFAULTS(),set:Object.assign({},old&&old.set)};
    // 지난 버전에서 연우로 놀던 기록은 이어서 씀
    const prev=old&&Array.isArray(old.players)&&old.players.find(p=>p.name==='연우');
    if(prev) Object.assign(S.players[1],{fed:prev.fed||0,active:prev.active||0,mfeeds:prev.mfeeds||S.players[1].mfeeds,stats:prev.stats||{},days:prev.days||{}});
  }
  if(S.v!==3){ // 새 버전: 아이 나이와 연우 한글 단계
    S.v=3;
    S.players.forEach(p=>{if(p.id==='siwoo')p.age='초6';if(p.id==='yeonwoo'){p.age='7살';if(p.level<3)p.level=3}if(p.id==='rinwoo')p.age='6살'});
  }
  if(!S.yeonUp){S.yeonUp=1;S.players.forEach(p=>{if(p.id==='yeonwoo'&&p.level===3)p.level=4})} // 연우 한글을 받침 단계로 한 번만 올림 (어른 설정에서 되돌릴 수 있음)
  S.set=Object.assign({len:8,showWord:false,voice:true,rate:.9,sfx:true},S.set||{});
  S.players.forEach(p=>{p.notes=p.notes||[];p.stats=p.stats||{};p.days=p.days||{};p.coins=p.coins||0;p.items=p.items||[];p.wear=p.wear||[];p.stamps=p.stamps||[];
    p.furn=p.furn||[];p.room=p.room||[];p.zone=p.zone||'forest';p.review=p.review||{};p.battleLv=p.battleLv||1;p.wrote=p.wrote||{};
    while(p.mfeeds.length<MONS.length)p.mfeeds.push(0);
    // 예전에 많이 놀았으면 그만큼 여행지를 열어 둠 (한 판에 11번쯤 먹임)
    if(!p.wins){p.wins={};let n=Math.floor(p.fed/11);for(const z of ZONES){const k=Math.min(ZONE_WINS,n);if(k>0)p.wins[z.id]=k;n-=k}}
    // 예전 오답노트는 오늘 복습할 문제로 옮김
    p.notes.forEach(id=>{if(!p.review[id])p.review[id]={due:dayNo(),box:0}});p.notes=[];
    if(p.id!=='siwoo')p.level=Math.min(4,Math.max(1,p.level||1))});
  save();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const dk=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const today=()=>dk(new Date());
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const dueCount=p=>Object.values(p.review).filter(r=>r.due<=dayNo()).length;
const zoneOpen=(p,k)=>k===0||(p.wins[ZONES[k-1].id]||0)>=ZONE_WINS;
const unlocked=p=>Math.min(MONS.length,1+Math.floor(p.fed/EGG_EVERY));
function streak(p){const d=new Date();if(!p.stamps.includes(dk(d)))d.setDate(d.getDate()-1);let n=0;while(p.stamps.includes(dk(d))){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- 소리 ---------- */
const synth=('speechSynthesis' in window)?window.speechSynthesis:null;
let koVoice=null,enVoice=null;
function pickVoice(){try{const v=synth.getVoices();koVoice=v.find(x=>/^ko[-_]KR/i.test(x.lang))||v.find(x=>/^ko/i.test(x.lang))||null;enVoice=v.find(x=>/^en[-_]US/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}catch(e){}}
if(synth){pickVoice();try{synth.addEventListener('voiceschanged',pickVoice)}catch(e){}}
const canSpeak=()=>!!synth&&S.set.voice;
// parts: [[글, 'ko'|'en'], ...] 를 차례로 읽음
function speakSeq(parts){
  if(!canSpeak()||!parts||!parts.length)return;
  try{synth.cancel();parts.forEach(([t,l])=>{const en=l==='en';const u=new SpeechSynthesisUtterance(t);u.lang=en?'en-US':'ko-KR';const vv=en?enVoice:koVoice;if(vv)u.voice=vv;u.rate=S.set.rate*(en?.85:1);u.pitch=en?1.05:1.15;synth.speak(u)})}catch(e){}
}
function speak(t){speakSeq([[t,'ko']])}
let ac=null;
function audio(){if(!S.set.sfx)return null;if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}
function tone(f,dur,type,vol,delay,f2){const a=audio();if(!a)return;const t=a.currentTime+(delay||0);const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol||.18,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
const sfx={
  pop:()=>tone(520,.09,'sine',.16,0,880),
  chomp:()=>{tone(170,.07,'square',.12);tone(140,.08,'square',.12,.13)},
  yum:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.16,'triangle',.16,.22+i*.09)),
  boing:()=>tone(330,.3,'sine',.16,0,170),
  fanfare:()=>[523,659,784,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.18,i*.13)),
  crack:()=>{tone(900,.05,'square',.1);tone(700,.05,'square',.1,.08)}
};

/* ---------- 화면 전환 ---------- */
const $=id=>document.getElementById(id);
let cur='home';
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));cur=id;document.body.dataset.scr=id}
const LVTXT=['','첫소리 2개 중에','첫소리 4개 중에','첫 글자 3개 중에','받침 있는 글자 3개 중에'];
const lvLine=p=>({siwoo:'초6 · 사자성어·낱말·수학·영어·과학',yeonwoo:'초1~2 · 한글·곱하기·영어',rinwoo:'기초 · 한글·숫자'})[KIND(p)];
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
sfx.boss=()=>[220,185,147].forEach((f,i)=>tone(f,.3,'sawtooth',.1,i*.22));
sfx.combo=()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.12,'square',.07,i*.07));

function renderHome(){
  M3D.setZone&&M3D.setZone('forest');
  $('players').innerHTML=S.players.map((p,i)=>{
    const n=p.days[today()]||0,s=streak(p),st=stageOf(p.mfeeds[p.active]||0);
    return `<div class="pcard"><button class="play" data-p="${i}" aria-label="${esc(p.name)} 시작"><div class="mini">${myMon(p)}</div><div class="pbody"><div class="nm">${esc(p.name)}</div><div class="lv">${lvLine(p)}</div><span class="go">시작!</span></div></button><div class="pfoot"><div class="sline">⭐ ${p.coins}${s?` · 🔥 ${s}일`:''} · ${n?`오늘 ${n}개 먹음`:'오늘은 아직 배고파요'}</div><div class="btns"><button class="book" data-b="${i}">📖 도감 ${unlocked(p)}/${MONS.length}</button><button class="book" data-sh="${i}">👗 옷</button><button class="book" data-rm="${i}">🏠 방</button></div></div></div>`}).join('');
  show('home');
}

/* ---------- 과목 고르기, 출석 도장 ---------- */
let pickP=0;
function stampRow(p){
  const W='일월화수목금토',out=[];
  for(let k=6;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);const on=p.stamps.includes(dk(d));out.push(`<div class="st${on?' on':''}${k===0?' td':''}" aria-label="${W[d.getDay()]}요일${on?' 도장':''}">${on?'🐾':W[d.getDay()]}</div>`)}
  const s=streak(p);
  return out.join('')+`<span class="sk">${s?`🔥 ${s}일 연속!`:'오늘 첫 도장을 찍어 봐요'}</span>`;
}
function renderPick(pi){
  pickP=pi;const p=S.players[pi];
  $('pTitle').textContent=`${p.name}, 오늘은 뭘 공부할까?`;
  $('stamps').innerHTML=stampRow(p);
  $('subs').innerHTML=SUBJ[KIND(p)].map(([id,nm,ic,sm])=>`<button class="sub" data-s="${id}"><span class="ic">${ic}</span>${nm}<small>${sm}</small></button>`).join('');
  renderZones(p);
  $('games').innerHTML=(GAMES[KIND(p)]||[]).map(([id,nm,ic,sm])=>`<button class="sub game" data-g="${id}"><span class="ic">${ic}</span>${nm}<small>${sm}</small></button>`).join('');
  $('pMon').innerHTML=myMon(p);
  show('pick');
  speak(`${p.name}, 어디로 가서 뭘 공부할까?`);
}

/* 여행지: 왕몬스터를 두 번 배부르게 하면 다음 곳이 열림 */
function renderZones(p){
  if(!zoneOpen(p,ZONES.findIndex(z=>z.id===p.zone)))p.zone='forest';
  $('zones').innerHTML=ZONES.map((z,k)=>{const op=zoneOpen(p,k),w=Math.min(ZONE_WINS,p.wins[z.id]||0);
    return `<button class="zone${z.id===p.zone?' on':''}${op?'':' lock'}" data-z="${k}" aria-label="${z.name}${op?'':' 아직 잠겨 있어요'}"><span class="ze">${op?z.e:'🔒'}</span>${z.name}<small>${op?'👑'.repeat(w)+'·'.repeat(ZONE_WINS-w):''}</small></button>`}).join('');
  M3D.setZone&&M3D.setZone(p.zone);
}
$('zones').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const p=S.players[pickP],k=+b.dataset.z;
  if(!zoneOpen(p,k)){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx.boing();const pr=ZONES[k-1];return speak(`${pr.name}에서 ${pr.boss}을 ${ZONE_WINS}번 배부르게 하면 열려!`)}
  p.zone=ZONES[k].id;save();sfx.pop();renderZones(p);speak(`${ZONES[k].name}! 출발!`)});

/* ---------- 꾸미기 상점 ---------- */
let shopP=0,shopFrom='home';
function renderShop(pi){
  shopP=pi;const p=S.players[pi];
  $('sTitle').textContent=`${p.name}의 꾸미기 상점`;
  $('coins').textContent=`⭐ 별 ${p.coins}개`;
  M3D.setZone&&M3D.setZone(p.zone);$('shopMon').innerHTML=myMon(p);
  $('shopGrid').innerHTML=ITEMS.map(it=>{const own=p.items.includes(it.id),on=p.wear.includes(it.id);
    return `<button class="item${own?' own':''}${on?' wear':''}" data-it="${it.id}"><span class="ie">${it.e}</span><span>${it.name}</span><small>${own?(on?'입는 중 · 누르면 벗기':'누르면 입기'):`⭐ ${it.price}개`}</small></button>`}).join('');
  show('shop');
}
const putOn=(p,it)=>{p.wear=p.wear.filter(w=>(ITEMS.find(x=>x.id===w)||{}).slot!==it.slot);p.wear.push(it.id)};
function happyShop(){const m=$('shopMon').querySelector('.mon');if(m){m.classList.remove('idle');m.classList.add('happy','jump')}}
$('shopGrid').addEventListener('click',e=>{
  const b=e.target.closest('[data-it]');if(!b)return;const p=S.players[shopP];const it=ITEMS.find(x=>x.id===b.dataset.it);
  if(p.items.includes(it.id)){const i=p.wear.indexOf(it.id);if(i<0)putOn(p,it);else p.wear.splice(i,1);sfx.pop();save();renderShop(shopP);if(i<0)happyShop();return}
  if(p.coins>=it.price){p.coins-=it.price;p.items.push(it.id);putOn(p,it);save();sfx.fanfare();speak(`우와! ${it.name} 샀다! 멋지다!`);renderShop(shopP);happyShop()}
  else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');sfx.boing();speak(`별이 ${it.price-p.coins}개 더 필요해! 문제를 풀고 별을 모아 보자!`)}
});

/* ---------- 문제 고르기 ---------- */
let R=null,busy=false;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function hPool(p){return p.level===4?BWORDS:p.level===3?WORDS.filter(x=>SIMPLE_V.includes(x.d.jung)):WORDS}
function hKey(p,x){return p.level===4?'J'+JONG_OK[x.d.jong]:x.cho}
function weightOf(p,key){const s=p.stats[key]||{ok:0,miss:0};return Math.max(.6,1+s.miss*1.5-s.ok*.15)}
function poolFor(p,s){
  const kd=KIND(p);
  if(kd==='siwoo')return (SIWOO[s]||[]).map(x=>Object.assign({k:'g'},x));
  if(s==='hangul')return hPool(p).map(x=>({k:'h',w:x,id:x.w,base:x.w}));
  if(s==='num')return (kd==='rinwoo'?RIN_NUM:YEON_NUM).map(t=>({k:'y',sub:'num',t,id:'n:'+t,base:'n:'+t,gen:true}));
  if(s==='eng')return Object.keys(ENG).map(t=>({k:'y',sub:'eng',t,id:'e:'+t,base:'e:'+t,gen:true}));
  return [];
}
function itemKey(p,x){return x.k==='h'?hKey(p,x.w):x.k==='y'?(x.sub==='num'?'N:':'E:')+x.t:'V:'+x.t}
function pickItems(p,subj,n){
  const subs=subj==='mix'?SUBJ[KIND(p)].map(s=>s[0]).filter(s=>s!=='mix'):[subj];
  const pools={};subs.forEach(s=>pools[s]=poolFor(p,s));
  const order=[];while(order.length<n+subs.length)order.push(...shuffle(subs.slice()));
  const out=[],used=new Set();
  { // 며칠 전에 틀린 문제를 먼저 몇 개
    const all=subs.flatMap(s=>pools[s]),d=dayNo();
    shuffle(Object.keys(p.review).filter(id=>p.review[id].due<=d)).forEach(id=>{if(out.length>=Math.min(3,n))return;const o=all.find(l=>l.id===id);if(o&&!used.has(o.base)){used.add(o.base);out.push(Object.assign({rev:true},o))}});
  }
  let guard=0;
  while(out.length<n&&guard++<800){
    const s=order[out.length%order.length];
    let list=pools[s].filter(o=>!used.has(o.base));
    if(!list.length&&pools[s].some(o=>o.gen))list=pools[s].slice(); // 만들어 내는 문제는 다 쓰면 다시
    if(!list.length)break;
    let tot=0;const wt=list.map(o=>{const v=weightOf(p,itemKey(p,o));tot+=v;return v});
    let r=Math.random()*tot,ch=list[list.length-1];
    for(let i=0;i<list.length;i++){r-=wt[i];if(r<=0){ch=list[i];break}}
    const last=out[out.length-1];
    if(last&&list.length>1&&itemKey(p,last)===itemKey(p,ch)&&Math.random()<.75)continue;
    used.add(ch.base);
    out.push(ch);
  }
  return out;
}
function hangulQ(p,w){
  let ans,opts;const {cho,jung,jong}=w.d;
  if(p.level===4){
    ans=comp(cho,jung,jong);
    const others=sample([0,...Object.keys(JONG_OK).map(Number)].filter(j=>j!==jong),2);
    opts=shuffle([ans,...others.map(j=>comp(cho,jung,j))]);
  }else if(p.level===3){
    ans=comp(cho,jung,jong);
    opts=shuffle([ans,...sample(SIMPLE_V.filter(v=>v!==jung),2).map(v=>comp(cho,v,jong))]);
  }else{
    ans=w.cho;const grp=SIMILAR.find(g=>g.includes(ans))||[];
    if(p.level===1){const far=BASIC.filter(c=>!grp.includes(c));opts=shuffle([ans,far[Math.floor(Math.random()*far.length)]])}
    else{const near=sample(grp.filter(c=>c!==ans),1);opts=shuffle([ans,...near,...sample(BASIC.filter(c=>c!==ans&&!near.includes(c)),3-near.length)])}
  }
  return{k:'h',item:w,ans,opts,key:hKey(p,w)};
}
const makeQ=(p,x)=>x.fixedQ?Object.assign({},x.fixedQ,{opts:shuffle(x.fixedQ.opts.slice())}):x.k==='h'?hangulQ(p,x.w):x.k==='y'?youngQ(p,x):x.gen?genQ(x):cardQ(x);

// 틀렸을 때 바꿔 낼 문제: 같은 과목, 같은 단계에서 이번 판에 없는 것
function otherItem(p,it,queue){
  const ps=SUBJ[KIND(p)].map(s=>s[0]).filter(s=>s!=='mix').map(s=>poolFor(p,s)),pool=ps.find(l=>l.some(o=>o.id===it.id))||ps[0];
  const rest=pool.filter(o=>o.base!==it.base&&o.id!==it.id),fresh=rest.filter(o=>!queue.some(q=>q.base===o.base)),list=fresh.length?fresh:rest;
  return list.length?list[Math.floor(Math.random()*list.length)]:it;
}

/* ---------- 놀이 ---------- */
const BOSS_N=3;
const alive=r=>R===r&&r&&!r.dead&&cur==='play';
function startRound(pi,subj){window.PGPlay?.who(S.players[pi].id);
  const p=S.players[pi];audio();
  if(R){R.dead=true;clearInterval(R.clock);clearTimeout(R.bossT)}{const rv=$('rival');if(rv)rv.innerHTML=''}
  const len=S.set.len;
  const zone=ZONES.find(z=>z.id===p.zone)||ZONES[0];M3D.setZone&&M3D.setZone(zone.id);$('play').className='screen';$('bubble').classList.remove('pen');
  R={pi,p,subj,zone,queue:pickItems(p,subj,len+BOSS_N),i:0,stars:0,eaten:[],firstTry:true,wrongs:0,Q:null,len,total:len+BOSS_N,done:0,combo:0,best:0,coins:0,boss:false};
  if(R.queue.length<R.total){R.total=R.queue.length;R.len=Math.max(1,R.total-BOSS_N)}
  $('bossBar').classList.remove('on');$('combo').innerHTML='';
  setMon(myMon(p));
  show('play');nextQ(true);
}
function setMon(html){$('monWrap').querySelectorAll('.mon').forEach(s=>s.remove());$('monWrap').insertAdjacentHTML('afterbegin',html);if(R.boss)monEl().style.scale='1.1';else setGrowth()}
function monEl(){return $('monWrap').querySelector('.mon')}
function setGrowth(){const p=R.p;const f=p.mfeeds[p.active]||0;const base=.82+Math.min(.18,f*.006);const g=base+R.done*.012;monEl().style.scale=g.toFixed(3)}
function renderDots(){$('dots').innerHTML=Array.from({length:R.total},(_,i)=>`<i class="${i>=R.len?'boss ':''}${i<R.done?(R.eaten[i]&&R.eaten[i].first?'done star':'done'):''}"></i>`).join('')}
const sayBtn=label=>synth&&S.set.voice?`<button class="say" id="say"><svg viewBox="0 0 24 24" fill="none" stroke="#24304a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z" fill="#24304a"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>${label}</button>`:'';
function nextQ(first,retry){ // retry: 틀려서 다른 문제로 바꿀 때 (한 번에 맞힌 것으로 치지 않아요)
  if(R.done>=R.total||R.i>=R.queue.length)return finish();
  if(!R.boss&&R.done>=R.len)return bossIntro();
  const Q=makeQ(R.p,R.queue[R.i]);Q.rev=R.queue[R.i].rev;R.Q=Q;R.firstTry=!retry;if(!retry)R.wrongs=0;
  renderDots();
  if(Q.k==='g'){
    $('play').classList.toggle('vocab',Q.mode==='card');
    $('bubble').innerHTML=`<div class="vlab">${Q.rev?'🔁 복습 · ':''}${esc(Q.label)}</div>${Q.pic||''}${Q.q?`<div class="vq${Q.young?' yq':''}">${esc(Q.q).replace(/\n/g,'<br>')}</div>`:''}${sayBtn(Q.young?'다시 듣기':'읽어 주기')}`;
    $('tray').innerHTML=Q.opts.map((t,k)=>Q.mode==='card'
      ?`<button class="fruit card in" style="animation-delay:${k*.08}s" data-i="${k}" aria-label="${esc(t)}">${fruitSVG(k+R.i)}<span class="ct">${esc(t)}</span></button>`
      :`<button class="fruit in" style="animation-delay:${k*.08}s" data-i="${k}" aria-label="${esc(t)} 열매">${fruitSVG(k+R.i)}<span class="t${t.length>=5?' s5':t.length>=4?' s4':t.length===3?' s3':''}">${esc(t)}</span></button>`).join('');
  }else{
    $('play').classList.remove('vocab');
    const w=Q.item;const showW=S.set.showWord||!synth;
    $('bubble').innerHTML=`<button class="pic" id="pic" aria-label="${w.w} 다시 듣기">${w.e}</button><div class="word">${showW?esc(w.w):''}</div>${sayBtn('다시 듣기')}`;
    $('tray').innerHTML=Q.opts.map((t,k)=>`<button class="fruit in" style="animation-delay:${k*.08}s" data-i="${k}" aria-label="${t} 열매">${fruitSVG(k+R.i)}<span class="t">${t}</span></button>`).join('');
  }
  monEl().classList.remove('happy','open');
  busy=false;
  if(first)prompt(true);else setTimeout(()=>prompt(false),80);
}
function prompt(first){
  const Q=R.Q;
  if(Q.k==='g'){
    if(Q.young)return speakSeq(first?[[`${R.p.name}, 맞히면 몬스터가 먹어!`,'ko'],...Q.say]:Q.say);
    if(first)speak(`${R.p.name}, 문제를 맞히면 몬스터가 먹어!`);
    return;
  }
  const w=Q.item.w,lv=R.p.level;
  if(!first)return speak(`${w} 먹고 싶어!`);
  speak(`${w} 먹고 싶어! `+(lv===4?'받침을 잘 들어 봐!':lv===3?'첫 글자 열매를 줘!':'첫소리 열매를 줘!'));
}
function hintSay(){
  const Q=R.Q;
  if(Q.k==='g')return speakSeq(Q.say);
  const w=Q.item.w,f=w[0];
  speak(w.length>1?`${f}, ${f}, ${w}`:`${w}, ${w}`);
}

/* 보스: 판 마지막에 배고픈 왕몬스터 */
function bossIntro(){
  R.boss=true;busy=true;
  $('play').classList.remove('vocab');
  $('tray').innerHTML='';
  setMon(monSVG(R.zone.id));
  const m=monEl();m.classList.remove('idle');m.classList.add('jump');
  updBoss();renderDots();
  $('bubble').innerHTML=`<div class="vlab">보스 등장!</div><div class="vq yq">배고픈 ${R.zone.boss}이<br>나타났어요!</div><div class="vex">${R.total-R.len}번 맞혀서 배부르게 해 주세요</div><button class="say" id="bossGo">먹이 주기 시작 ▶</button>`;
  sfx.boss();speak(`앗! 배고픈 ${R.zone.boss}이 나타났어! ${R.total-R.len}번 맞혀서 배부르게 해 줘!`);
  const r=R;R.bossT=setTimeout(()=>{if(alive(r))bossGo()},6000);
}
function bossGo(){if(!R||!R.boss||R.bossStarted)return;clearTimeout(R.bossT);R.bossStarted=true;const m=monEl();m.classList.remove('jump');m.classList.add('idle');nextQ(false)}
function updBoss(){const n=R.done-R.len,t=R.total-R.len;$('bossBar').classList.add('on');$('bossBar').innerHTML=`배부름${Array.from({length:t},(_,i)=>`<i>${i<n?'🍖':'⚪'}</i>`).join('')}`}
function bossWin(){
  busy=true;R.coins+=5;R.bossWon=true;
  const zk=ZONES.indexOf(R.zone),wn=(R.p.wins[R.zone.id]||0)+1;R.p.wins[R.zone.id]=wn;
  if(wn===ZONE_WINS&&ZONES[zk+1])R.newZone=ZONES[zk+1];
  const m=monEl();m.classList.remove('idle','chomp');m.classList.add('happy','jump');
  $('tray').innerHTML='';
  $('bubble').innerHTML=`<div class="vlab ok">보스 성공!</div><div class="vq yq">${R.zone.boss}이 배불러서<br>기분이 좋아졌어요</div><div class="vans">⭐ 보너스 별 5개!</div>`;
  sfx.fanfare();speak(`와! ${R.zone.boss}이 배불러서 기분이 좋아졌어! 보너스 별 다섯 개!`);
  const r=R;setTimeout(()=>{if(alive(r))finish()},3300);
}

/* 연속 정답 콤보 */
function showCombo(){$('combo').innerHTML=R.combo>=2?`🔥<b>${R.combo}</b>`:''}
function comboCheck(){
  showCombo();const c=R.combo;
  if(c===3||c===5||c===8||(c>8&&c%5===0)){
    const bonus=c>=5?2:1;R.coins+=bonus;
    const el=$('comboPop');el.textContent=`🔥 ${c}연속! 별 +${bonus}`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
    sfx.combo();
  }
}

/* 열매 끌기 / 누르기 */
let drag=null;
$('tray').addEventListener('pointerdown',e=>{
  const el=e.target.closest('.fruit');if(!el||busy||el.classList.contains('dim'))return;
  e.preventDefault();audio();
  el.classList.remove('in');
  try{el.setPointerCapture(e.pointerId)}catch(_){}
  drag={el,id:e.pointerId,sx:e.clientX,sy:e.clientY,x:0,y:0,moved:false};
  el.classList.add('drag');sfx.pop();
});
addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  drag.x=e.clientX-drag.sx;drag.y=e.clientY-drag.sy;
  if(Math.hypot(drag.x,drag.y)>10)drag.moved=true;
  drag.el.style.transform=`translate(${drag.x}px,${drag.y}px) scale(1.08)`;
  monEl().classList.toggle('open',overMon(e.clientX,e.clientY,90));
});
function endDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;d.el.classList.remove('drag');
  if(e.type==='pointercancel'){return back(d.el,d.x,d.y)}
  if(!d.moved||overMon(e.clientX,e.clientY,90)) feed(d.el,d.x,d.y);
  else {monEl().classList.remove('open');back(d.el,d.x,d.y)}
}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
// 키보드로 누를 때
$('tray').addEventListener('click',e=>{if(e.detail!==0)return;const el=e.target.closest('.fruit');if(el&&!busy&&!el.classList.contains('dim'))feed(el,0,0)});
function overMon(x,y,pad){const r=$('monWrap').getBoundingClientRect();return x>r.left-pad&&x<r.right+pad&&y>r.top-pad&&y<r.bottom+pad}
function mouthPoint(){const q=M3D.ok&&M3D.mouth(monEl());if(q)return q;const mt=monEl().querySelector('.mt');const r=(mt||$('monWrap')).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
function back(el,x,y){
  const a=el.animate([{transform:`translate(${x}px,${y}px)`},{transform:'translate(0,0)'}],{duration:350,easing:'cubic-bezier(.3,1.5,.6,1)'});
  el.style.transform='';return a.finished.catch(()=>{});
}
async function fly(el,x,y){
  el.style.transform=`translate(${x}px,${y}px)`;
  const r=el.getBoundingClientRect();const m=mouthPoint();
  const tx=x+(m.x-(r.left+r.width/2)),ty=y+(m.y-(r.top+r.height/2));
  monEl().classList.add('open');
  const a=el.animate([{transform:`translate(${x}px,${y}px) scale(1)`},{transform:`translate(${tx}px,${ty}px) scale(.3)`}],{duration:Math.max(220,420-Math.hypot(x,y)*.4),easing:'ease-in',fill:'forwards'});
  await a.finished.catch(()=>{});
  return{a};
}
// 놀이 기록(부모님 화면)에 적을 과목
const subOf=Q=>{const it=Q.item||{};if(Q.k==='h')return'ko';if(it.sub)return it.sub==='eng'?'en':'num';const s=Object.keys(SIWOO).find(k=>SIWOO[k].some(o=>o.id===it.id));return s==='eng6'?'en':s||'etc'};
function record(ok){const k=R.Q.key;window.PGPlay?.quiz(ok,subOf(R.Q));const s=R.p.stats[k]||(R.p.stats[k]={ok:0,miss:0});ok?s.ok++:s.miss++}
// 틀리면 내일 다시, 복습에서 바로 맞히면 3일 뒤, 7일 뒤로 미루고 그다음엔 졸업
function noteUpdate(ok){
  const Q=R.Q,it=Q.item;if(!it)return;const id=Q.k==='h'?it.w:it.id;if(!id)return;
  const n=R.p.review,r=n[id],d=dayNo();
  if(!ok){n[id]={due:d+1,box:0};const ks=Object.keys(n);if(ks.length>80)delete n[ks[0]]}
  else if(R.firstTry&&r&&r.due<=d){if(++r.box>=3)delete n[id];else r.due=d+(r.box===1?3:7)}
}
async function feed(el,x,y){
  if(R&&R.onPick)return R.onPick(el);
  if(busy)return;busy=true;
  const r0=R;const v=R.Q.opts[+el.dataset.i];const m=monEl();
  const {a}=await fly(el,x,y);
  if(R!==r0)return;
  if(v===R.Q.ans){
    record(true);noteUpdate(true);
    el.style.visibility='hidden';a.cancel();
    m.classList.remove('open','idle');void m.offsetWidth;m.classList.add('chomp','happy');
    sfx.chomp();sfx.yum();crumbs();
    R.eaten.push({Q:R.Q,first:R.firstTry});
    if(R.firstTry){R.stars++;R.coins++;R.combo++;R.best=Math.max(R.best,R.combo);comboCheck()}
    R.done++;renderDots();
    if(R.boss)updBoss();else setGrowth();
    $('tray').querySelectorAll('.fruit').forEach(f=>{if(f!==el)f.classList.add('dim')});
    learnCard();
    if(R.Q.k==='h'||R.Q.young){const r=R;setTimeout(()=>{if(alive(r))advance()},R.Q.young?3200:2300)}
  }else{
    record(false);noteUpdate(false);
    R.firstTry=false;R.wrongs++;R.combo=0;showCombo();
    m.classList.remove('open','idle');void m.offsetWidth;m.classList.add('no');sfx.boing();
    a.cancel();el.style.transform='';
    await el.animate([{transform:'translate(0,-60px) scale(.6)'},{transform:'translate(0,0) scale(1)'}],{duration:450,easing:'cubic-bezier(.3,1.6,.6,1)'}).finished.catch(()=>{});
    if(R!==r0)return;
    el.classList.add('dim');
    // 틀리면 정답을 보여 준 뒤 같은 단계의 다른 문제로 바꿔요. 맞혀야 다음으로 넘어가요
    const Q=R.Q,ans=Q.ans;
    $('tray').querySelectorAll('.fruit').forEach(t=>t.classList.add(Q.opts[+t.dataset.i]===ans?'hint':'dim'));
    showAnswer(Q);
    if(Q.k==='g'){if(Q.young)speakSeq([['아깝다! 정답은','ko'],...(Q.sayOk||[]).map(([t,l])=>[t.replace(/^(딩동댕|맞아)!\s*/,''),l]).filter(s=>s[0]),['다른 문제를 풀어 보자!','ko']]);else speak('아깝다! 정답을 읽어 보고 다른 문제를 풀어 보자!')}
    else{const w=Q.item.w;speak(`아깝다! 정답은 ${NAME[ans]||ans}! ${w}! 다른 문제를 풀어 보자!`)}
    // 틀린 문제는 이번 판에서 세 문제 뒤에 한 번 더 (보스 문제는 빼고)
    const it=R.queue[R.i];
    if(!it.fixedQ&&!R.boss)R.queue.splice(Math.min(R.queue.length,R.i+3),0,Object.assign({},it,{fixedQ:R.Q}));
    const alt=otherItem(R.p,it,R.queue);R.queue[R.i]=alt;
    setTimeout(()=>{if(R===r0)m.classList.remove('no'),m.classList.add('idle')},500);
    setTimeout(()=>{if(alive(r0))nextQ(false,true)},Q.k==='g'&&!Q.young?3400:4200);
  }
}
function advance(){
  if(cur!=='play'||!R)return;
  const m=monEl();m.classList.remove('chomp');m.classList.add('idle');R.i++;
  if(R.boss&&R.done>=R.total)return bossWin();
  nextQ(false);
}
function learnCard(){
  const Q=R.Q,lv=R.p.level;
  const cheer=['딩동댕!','맛있다!','최고야!','냠냠!'][Math.floor(Math.random()*4)];
  if(Q.k==='g'){
    $('bubble').innerHTML=`<div class="vlab ok">${R.firstTry?'정답!':'맞았어!'}</div><div class="vans">${esc(Q.head)}</div>${Q.ex?`<div class="vex">${esc(Q.ex)}</div>`:''}${Q.young?'':'<button class="say" id="nextBtn">다음 문제 ▶</button>'}`;
    if(Q.young)setTimeout(()=>speakSeq(Q.sayOk||[[cheer,'ko']]),300);else speak(cheer);
    return;
  }
  const w=Q.item,first=w.w[0],rest=esc(w.w.slice(1));
  const j=JUNG[w.d.jung],k=w.d.jong;
  let top,say;
  if(lv===4){top=`<span>${w.cho}</span><span class="op">+</span><span>${j}</span><span class="op">+</span><span class="j">${JONG_OK[k]}</span><span class="op">=</span><span class="j">${first}</span>`;say=`${cheer} ${first}! ${NAME[JONG_OK[k]]} 받침!`}
  else if(lv===3&&!k){top=`<span class="j">${w.cho}</span><span class="op">+</span><span>${j}</span><span class="op">=</span><span class="j">${first}</span>`;say=`${cheer} ${first}! ${w.w}`}
  else if(lv===3){top=`<span class="j">${first}</span>`;say=`${cheer} ${first}! ${w.w}`}
  else{top=`<span class="j">${w.cho}</span>`;say=`${cheer} ${w.w}${josa(w.w,'은','는')} ${NAME[w.cho]}!`}
  $('bubble').innerHTML=`<div class="learn">${top}</div><div class="word"><b>${first}</b>${rest}</div>`;
  setTimeout(()=>speak(say),350);
}
function crumbs(){
  const box=$('crumbs');const pieces=['💖','✨','⭐','💛','✨'];
  box.innerHTML=Array.from({length:9},(_,i)=>{const ang=Math.PI*2*i/9,d=90+Math.random()*50;return `<span style="--x:${Math.cos(ang)*d}px;--y:${Math.sin(ang)*d-30}px">${pieces[i%pieces.length]}</span>`}).join('');
  setTimeout(()=>box.innerHTML='',1100);
}

/* ---------- 보상 ---------- */
function finish(){
  if(cur!=='play'||!R||R.finished)return;R.finished=true;
  const p=R.p;const before=unlocked(p),st0=stageOf(p.mfeeds[p.active]||0);
  p.fed+=R.done;p.mfeeds[p.active]=(p.mfeeds[p.active]||0)+R.done;
  const t=today();p.days[t]=(p.days[t]||0)+R.done;
  const keys=Object.keys(p.days);if(keys.length>60)keys.slice(0,keys.length-60).forEach(k=>delete p.days[k]);
  let stampNew=false;
  if(R.done&&!p.stamps.includes(t)){p.stamps.push(t);if(p.stamps.length>120)p.stamps.shift();stampNew=true;R.coins+=3}
  p.coins+=R.coins;
  const after=unlocked(p),st1=stageOf(p.mfeeds[p.active]);save();
  window.PGPlay?.mark(R.game?'몬스터 놀이 끝':'먹이 주기 끝');
  const ratio=R.total?R.stars/R.total:1;const n=ratio>=.85?3:ratio>=.5?2:1;
  $('rTitle').textContent=R.title||`${p.name} 최고! ${R.bossWon?R.zone.boss+'도 배불러!':'냠냠, 배불러!'}`;
  $('stars').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 100 100" class="${i<n?'on':''}" style="animation-delay:${.2+i*.25}s"><path d="M50 6l13 28 30 3-23 20 7 30-27-16-27 16 7-30L7 37l30-3z" fill="${i<n?'#ffd23f':'#ffffff88'}" stroke="#24304a" stroke-width="5" stroke-linejoin="round"/></svg>`).join('');
  $('rMon').innerHTML=monSVG(p.active,false,p.wear,st0);const rm=$('rMon').querySelector('.mon');rm.classList.remove('idle');rm.classList.add('happy','jump');
  $('rCoin').className='on';
  $('rCoin').innerHTML=`⭐ 별 <b style="color:var(--accent);font-weight:400">+${R.coins}개</b> 받았어요 · 모두 ${p.coins}개`
    +(stampNew?`<br>🐾 오늘의 출석 도장 쾅! (별 3개 선물 · ${streak(p)}일 연속)`:'')
    +(R.newZone?`<br>${R.newZone.e} 새 여행지 <b>${R.newZone.name}</b>${josa(R.newZone.name,'이','가')} 열렸어요!`:'')
    +(R.best>=3?`<br>🔥 최고 ${R.best}연속 정답!`:'');
  $('eaten').innerHTML=R.eaten.map(o=>o.Q.k==='h'
    ?`<div><span>${o.Q.item.e}</span><span style="font-family:var(--font);font-size:20px"><b>${o.Q.item.w[0]}</b>${esc(o.Q.item.w.slice(1))}</span></div>`
    :`<div class="vchip${o.first?'':' re'}">${esc(o.Q.head)}</div>`).join('')
    +(Object.keys(p.review).length?`<p class="enote">🔁 복습할 문제 ${Object.keys(p.review).length}개가 며칠 뒤에 다시 나와요.</p>`:'');
  const h=$('hatch');h.className='';h.innerHTML='';
  sfx.fanfare();
  if(st1>st0){ // 진화
    const nm0=monName(p.active,st0),nm1=monName(p.active,st1);
    h.classList.add('on');h.innerHTML=`<div>어? <b>${nm0}</b>의 몸이 반짝여요!</div>`;
    speak(`어? ${nm0}의 몸이 반짝여!`);
    setTimeout(()=>{const el=$('rMon').querySelector('.mon');if(!el)return;el.dataset.next=st1;el.classList.add('evolve');if(!M3D.ok)el.classList.remove('evolve');sfx.combo()},900);
    setTimeout(()=>{sfx.fanfare();const el=$('rMon').querySelector('.mon');if(el)el.classList.add('petted');h.innerHTML=`<div>짠! <b>${nm1}</b>${josa(nm1,'으로','로')} 진화했어요!</div><div class="muted">${STAGE_NAME[st1]} 몬스터가 되었어요</div>`+(after>before?`<div>🥚 새 알 친구도 왔어요. 도감에서 만나 보세요!</div>`:'');speak(`짠! ${nm1}${josa(nm1,'으로','로')} 진화했어!`)},2700);
  }else if(after>before){
    const ni=after-1,m=MONS[ni];
    h.classList.add('on');
    h.innerHTML=`<div>어? 알이 움직여요!</div><div class="egg shake">${eggPic(ni)}</div>`;
    setTimeout(()=>{sfx.crack();h.innerHTML=`<div>새 친구 <b style="color:${m.c};font-weight:400">${m.name}</b>${josa(m.name,'이','가')} 태어났어요!</div><div style="width:150px;aspect-ratio:1">${monPic(ni,0)}</div><button class="big" id="useNew">${m.name}${josa(m.name,'이랑','랑')} 놀기</button>`;
      speak(`우와! 새 친구 ${m.name}${josa(m.name,'이','가')} 태어났어!`);
      $('useNew').onclick=()=>{p.active=ni;save();$('rMon').innerHTML=myMon(p);$('rMon').querySelector('.mon').classList.add('happy');$('useNew').remove()};
    },1700);
  }else{
    const left=after<MONS.length?EGG_EVERY-(p.fed%EGG_EVERY):0;
    const got=R.coins;
    setTimeout(()=>speak(`냠냠, 배불러! 고마워 ${p.name}! 별 ${got}개를 받았어!${left?` ${left}번 더 먹으면 새 알이 나와!`:''}`),900);
    const need=st1<2?STAGE_AT[st1+1]-p.mfeeds[p.active]:0;
    const L=[];if(need)L.push(`진화까지 <b>${need}번</b>`);if(left)L.push(`새 알까지 <b>${left}번</b>`);
    if(L.length){h.classList.add('on');h.innerHTML=`<div style="font-size:20px">${L.join(' · ')} 더 먹이면 돼요</div>`}
  }
  show('reward');
}

/* ---------- 도감 ---------- */
let bookP=0;
function renderBook(pi){
  bookP=pi;const p=S.players[pi];const u=unlocked(p);
  $('bTitle').textContent=`${p.name}의 몬스터 도감`;
  M3D.setZone&&M3D.setZone(p.zone);
  $('bookGrid').innerHTML=ZONES.map(z=>`<h3>${z.e} ${z.name} 친구들</h3>`+MONS.map((m,i)=>m.zone!==z.id?'':i<u
    ?(()=>{const f=p.mfeeds[i]||0,st=stageOf(f),nx=st<2?STAGE_AT[st+1]:0;return `<button class="bcard ${i===p.active?'sel':''}" data-m="${i}">${monPic(i,st)}<span>${monName(i,st)}</span><small>${STAGE_NAME[st]}${i===p.active?' · 지금 친구':''}</small><i class="evo"><i style="width:${nx?Math.round((f-STAGE_AT[st])/(nx-STAGE_AT[st])*100):100}%"></i></i><small>${nx?`진화까지 ${nx-f}번`:'다 자랐어요 ⭐'}</small></button>`})()
    :`<div class="bcard lock">${eggPic(i)}<span>?</span><small>${i*EGG_EVERY-p.fed}번 더 먹이면 만나요</small></div>`).join('')).join('');
  show('book');
}
$('bookGrid').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const p=S.players[bookP];p.active=+b.dataset.m;save();sfx.pop();{const nm=monName(p.active,stageOf(p.mfeeds[p.active]||0));speak(`${nm}${josa(nm,'이랑','랑')} 놀자!`)};renderBook(bookP)});

/* ---------- 어른 설정 ---------- */
function openGate(){
  const a=3+Math.floor(Math.random()*6),b=4+Math.floor(Math.random()*5),ans=a+b;
  const set=new Set([ans]);while(set.size<4)set.add(ans+Math.floor(Math.random()*9)-4);
  $('gateQ').textContent=`${a} + ${b} = ?`;
  $('gateA').innerHTML=shuffle([...set]).map(n=>`<button data-n="${n}">${n}</button>`).join('');
  $('gateA').onclick=e=>{const b2=e.target.closest('button');if(!b2)return;if(+b2.dataset.n===ans){$('gate').classList.remove('on');openParent()}else{b2.style.opacity=.3}};
  $('gate').classList.add('on');
}
let resetArm=null;
function keyLabel(k){
  if(k.startsWith('V:'))return VLABEL[k.slice(2)]||k.slice(2);
  if(k.startsWith('N:'))return NLABEL[k.slice(2)]||k.slice(2);
  if(k.startsWith('E:'))return ELABEL[k.slice(2)]||k.slice(2);
  if(k.startsWith('J'))return `${k.slice(1)} 받침`;
  return k;
}
function grid(p,keys,label,cols){
  const has=keys.some(k=>p.stats[k]);if(!has)return'';
  return `<h4>${label}</h4><div class="statgrid" style="grid-template-columns:repeat(${cols||7},minmax(0,1fr))">${keys.map(k=>{const s=p.stats[k];const show=k.startsWith('J')?k.slice(1):keyLabel(k);if(!s)return `<div>${show}<b>-</b></div>`;const r=Math.round(s.ok/(s.ok+s.miss)*100);return `<div class="${r>=80?'good':r<60?'weak':''}">${show}<b>${r}%</b></div>`}).join('')}</div>`;
}
function openParent(){
  const st=S.set;
  const prow=(p,i)=>{
    const kd=KIND(p);
    const weak=Object.keys(p.stats).filter(k=>p.stats[k].ok+p.stats[k].miss>=3).sort((a,b)=>p.stats[a].ok/(p.stats[a].ok+p.stats[a].miss)-p.stats[b].ok/(p.stats[b].ok+p.stats[b].miss)).slice(0,3).map(keyLabel);
    const days=Object.entries(p.days).slice(-7).map(([d,n])=>`${d.slice(5)} ${n}개`).join(' · ');
    return `<div class="prow"><label>이름 <input type="text" id="nm${i}" maxlength="8" value="${esc(p.name)}"> <span class="muted">${esc(p.age||'')} · ⭐ 별 ${p.coins}개 · 🔥 ${streak(p)}일 연속</span></label>
      ${kd==='siwoo'?'<p class="muted">초6 문제: 사자성어·속담, 낱말·맞춤법, 수학(백분율, 비례식, 원, 부피·겉넓이, 각기둥·각뿔, 축척, 분수·소수 나눗셈, 평균), 영어 낱말·문장, 과학</p>'
        :`<p class="muted">${kd==='yeonwoo'?'초1~2: 받침 있는 한글, 두 자리 수 더하기·빼기, 간단한 곱하기(2~5단), 시계, 영어 낱말과 짧은 문장, 글자 요리':'기초: 첫소리, 1부터 10까지 숫자, 모양, 글자 따라 쓰기'} · 문제를 모두 소리로 읽어 줘요. 한글 단계:</p><div class="seg" data-lv="${i}">${[1,2,3,4].map(l=>`<button data-l="${l}" class="${p.level===l?'on':''}">${l}단계 · ${LVTXT[l]}</button>`).join('')}</div>`}
      ${kd!=='siwoo'?grid(p,BASIC,'첫소리별 맞힌 비율 (처음 고른 열매 기준)')+grid(p,Object.values(JONG_OK).map(j=>'J'+j),'받침별 맞힌 비율'):''}
      ${grid(p,Object.keys(p.stats).filter(k=>/^[NE]:/.test(k)),'숫자·영어 맞힌 비율',4)}
      ${grid(p,Object.keys(p.stats).filter(k=>k.startsWith('V:')),'문제 종류별 맞힌 비율',4)}
      <p class="muted">지금까지 ${p.fed}번 먹였어요. ${weak.length?`자주 헷갈리는 것: <b>${weak.join(', ')}</b>. 이런 문제가 더 자주 나와요.`:'아직 기록이 적어요.'}${Object.keys(p.review).length?` 복습할 문제 ${Object.keys(p.review).length}개(오늘 ${dueCount(p)}개).`:''}${days?`<br>최근: ${days}`:''}</p>
      <button class="danger" data-reset="${i}">${esc(p.name)} 기록 지우기</button></div>`;
  };
  $('parentPanel').innerHTML=`<h3>어른 설정</h3>
    <p class="muted">아이가 시작을 누르면 과목을 골라요. 처음에 바로 맞히면 별 1개, 3·5연속 정답이면 보너스 별, 판 마지막 왕몬스터를 배부르게 하면 별 5개, 하루 첫 판을 끝내면 출석 도장과 별 3개를 받아요. 별은 몬스터 옷과 방 꾸미기에 써요. 틀린 문제는 힌트를 주고 다시 풀게 하고, 다음 날, 3일 뒤, 7일 뒤에 복습으로 다시 나와요. 여행지마다 왕몬스터를 2번 배부르게 하면 다음 여행지가 열려요. 처음 고른 열매로 대부분 맞히면 한글 단계를 한 단계씩 올려 주세요.</p>
    ${S.players.map(prow).join('')}
    <h4>한 판에 먹이는 수 (왕몬스터 문제 3개는 따로)</h4>
    <div class="seg" id="lenSeg">${[5,8,10].map(n=>`<button data-n="${n}" class="${st.len===n?'on':''}">${n}개</button>`).join('')}</div>
    <h4>소리</h4>
    <div class="trow"><span>읽어 주기${synth?'':' (이 기기는 읽어 주기를 지원하지 않아요)'}</span><button class="toggle ${st.voice&&synth?'on':''}" data-t="voice" aria-label="읽어 주기"></button></div>
    <div class="trow"><span>읽는 빠르기</span><div class="seg" id="rateSeg">${[[.75,'천천히'],[.9,'보통'],[1.05,'빠르게']].map(([r,l])=>`<button data-r="${r}" class="${st.rate===r?'on':''}">${l}</button>`).join('')}</div></div>
    <div class="trow"><span>효과음</span><button class="toggle ${st.sfx?'on':''}" data-t="sfx" aria-label="효과음"></button></div>
    <div class="trow"><span>그림 아래에 낱말 글자 보여 주기<br><span class="muted">한글 문제에서 켜면 글자 모양을 보고 맞힐 수 있어 쉬워져요</span></span><button class="toggle ${st.showWord?'on':''}" data-t="showWord" aria-label="낱말 글자 보여 주기"></button></div>
    <p class="muted">기록은 이 기기의 이 브라우저에만 남아요.</p>
    <button class="close" id="parentClose">저장하고 닫기</button>`;
  $('parent').classList.add('on');
}
$('parentPanel').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const seg=b.closest('[data-lv]');
  if(seg&&b.dataset.l){S.players[+seg.dataset.lv].level=+b.dataset.l;save();return openParent()}
  if(b.closest('#lenSeg')){S.set.len=+b.dataset.n;save();return openParent()}
  if(b.closest('#rateSeg')){S.set.rate=+b.dataset.r;save();speak('사과');return openParent()}
  if(b.dataset.t){if(b.dataset.t==='voice'&&!synth)return;S.set[b.dataset.t]=!S.set[b.dataset.t];save();return openParent()}
  if(b.dataset.reset!=null){const i=+b.dataset.reset;
    if(resetArm===i){const o=S.players[i];S.players[i]=newPlayer(o.id,o.name,o.level,o.age);resetArm=null;save();return openParent()}
    resetArm=i;b.textContent='정말 지울까요? 별·꾸미기·도장도 지워져요. 한 번 더 누르면 지워져요';return}
  if(b.id==='parentClose'){$('parent').classList.remove('on');resetArm=null;renderHome()}
});
$('parentPanel').addEventListener('input',e=>{const m=e.target.id&&e.target.id.match(/^nm(\d)$/);if(!m)return;const v=e.target.value.trim();if(v){S.players[+m[1]].name=v;save()}});

/* ---------- 버튼 연결 ---------- */
$('players').addEventListener('click',e=>{
  const sh=e.target.closest('[data-sh]');if(sh){sfx.pop();shopFrom='home';return renderShop(+sh.dataset.sh)}
  const rm=e.target.closest('[data-rm]');if(rm){sfx.pop();return renderRoom(+rm.dataset.rm)}
  const b=e.target.closest('[data-b]');if(b){sfx.pop();return renderBook(+b.dataset.b)}
  const p=e.target.closest('[data-p]');if(p){sfx.pop();renderPick(+p.dataset.p)}
});
$('subs').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){sfx.pop();startRound(pickP,b.dataset.s)}});
$('bubble').addEventListener('click',e=>{
  if(e.target.closest('#nextBtn')){sfx.pop();return advance()}
  if(e.target.closest('#bossGo')){sfx.pop();return bossGo()}
  if(e.target.closest('#say,#pic')&&!busy){sfx.pop();if(R.game==='write')sayWrite();else if(R.game==='cook')sayCook();else hintSay()}
});
const stopTalk=()=>{if(synth)try{synth.cancel()}catch(_){}};
$('homeBtn').onclick=()=>{stopTalk();if(R){R.dead=true;clearTimeout(R.bossT);clearInterval(R.clock)}renderPick(R?R.pi:0)};
$('again').onclick=()=>R.game?startGame(R.pi,R.game):startRound(R.pi,R.subj);
$('games').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){sfx.pop();startGame(pickP,b.dataset.g)}});
$('toHome').onclick=()=>renderPick(R.pi);
$('toShop').onclick=()=>{sfx.pop();shopFrom='reward';renderShop(R.pi)};
$('shopBack').onclick=()=>{if(shopFrom==='reward'&&R){const p=R.p;$('rMon').innerHTML=myMon(p);$('rMon').querySelector('.mon').classList.add('happy');show('reward')}else renderHome()};
$('pickBack').onclick=()=>{stopTalk();renderHome()};
$('bookBack').onclick=()=>renderHome();
$('gear').onclick=openGate;
$('gateClose').onclick=()=>$('gate').classList.remove('on');

/* ---------- 시작 ---------- */
if(M3D.ok)M3D.setSpec(specOf);
function start(){load();renderHome()}
