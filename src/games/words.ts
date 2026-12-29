import type { Lang } from '../core/i18n'

/** The box, sorted by what a word is for, so that a beginner knows where to look. `poems` = words from the poems on the site. */
export type Kind = 'things' | 'does' | 'how' | 'small' | 'poems'
export const KINDS: Kind[] = ['things', 'does', 'how', 'small', 'poems']
type Box = Record<Exclude<Kind, 'poems'>, string[]>
const box = (things: string, does: string, how: string, small: string): Box =>
  ({ things: things.split(' '), does: does.split(' '), how: how.split(' '), small: small.split(' ') })

const EN = box(
  'moon tea knight road rain cat window morning sea snow light name river mountain bread breath shadow summer street bird garden clock letter lamp door stone wind winter boat apple forest candle silence song train mirror kettle dog night star pocket island coat echo',
  'waits sings forgets walks opens keeps falls remembers laughs drinks sleeps turns glows hides answers grows whispers returns dances listens breathes melts wanders knocks hums dreams',
  'quiet slow small blue last warm almost again never here tomorrow old green early soft empty golden far together always gently bright lost brave sideways today',
  'the a my your and but not in under without is was will be I you we it of to with on no one this if when like')
const RU = box(
  'луна чай конь дорога дождь кот окно утро море снег свет имя река гора хлеб тень лето улица птица сад письмо лампа дверь камень ветер зима лодка яблоко лес свеча тишина песня поезд зеркало чайник собака ночь звезда карман остров пальто эхо облако сон',
  'ждёт поёт забывает идёт открывает хранит падает помнит смеётся молчит спит светится прячет отвечает растёт шепчет возвращается танцует слушает дышит тает бродит стучит мечтает летит верит',
  'тихо медленно маленький синий последний тёплый почти снова никогда здесь завтра старый зелёный рано мягкий пустой золотой далеко вместе всегда осторожно светлый вслух смелый сегодня вчера',
  'я ты мы и но не в на под без как где это мой твоя он она к с из у там ещё уже если когда')
const HE = box(
  'ירח תה סוס דרך גשם חתול חלון בוקר ים שלג אור שם נהר הר לחם נשימה צל קיץ רחוב ציפור גן שעון מכתב מנורה דלת אבן רוח חורף סירה תפוח יער נר שקט שיר רכבת מראה קומקום כלב לילה כוכב כיס אי מעיל הד',
  'מחכה שר שוכח הולך פותח שומר נופל זוכר צוחק שותה ישן מסתובב זוהר מסתיר עונה גדל לוחש חוזר רוקד מקשיב נושם נמס משוטט דופק מזמזם חולם',
  'לאט קטן כחול אחרון חם כמעט שוב אף־פעם כאן מחר ישן־נושן ירוק מוקדם רך ריק זהוב רחוק יחד תמיד בעדינות בהיר אבוד אמיץ היום אתמול בקול',
  'אני את אתה אנחנו הוא היא של אבל לא ב על בלי מתחת זה עם אל מן אם כש כמו יש אין עוד כבר גם')
const FR = box(
  'lune thé cavalier route pluie chat fenêtre matin mer neige lumière nom rivière montagne pain souffle ombre été rue oiseau jardin horloge lettre lampe porte pierre vent hiver bateau pomme forêt bougie silence chanson train miroir bouilloire chien nuit étoile poche île manteau écho',
  'attend chante oublie marche ouvre garde tombe rappelle rit boit dort tourne brille cache répond grandit murmure revient danse écoute respire fond erre frappe fredonne rêve',
  'doucement lentement petit bleu dernier tiède presque encore jamais ici demain vieux vert tôt doux vide doré loin ensemble toujours clair perdu courageux hier aujourd’hui',
  'le la les un une mon ta et mais pas dans sous sans est était je tu nous il elle de à avec sur personne ce si quand comme')
const BOXES: Record<Lang, Box> = { en: EN, ru: RU, he: HE, fr: FR }
/** This many are offered at a time, in the box and for a gap alike. */
export const SIX = 6

const shuffled = <T,>(list: T[], random: () => number): T[] => list.map((x) => [random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x)

export function words(lang: Lang, poems: string[], random = Math.random): Record<Kind, string[]> {
  const own = BOXES[lang], mine = Object.values(own).flat()
  const theirs = lang === 'ru' ? [...new Set(poems.join(' ').toLowerCase().match(/[а-яё]+(?:-[а-яё]+)*/g) ?? [])].filter((w) => w.length > 2 && !mine.includes(w)) : []
  const some = (list: string[]) => shuffled(list, random).slice(0, SIX)
  return { things: some(own.things), does: some(own.does), how: some(own.how), small: some(own.small), poems: some(theirs) }
}

/**
 * Beginnings with gaps, to fill in word by word. "/" is a new line, (a|b|c) is a gap and what fits in it.
 * Every choice has to agree with the words around it, and with every choice in the other gaps. Twelve for each gap: two groups of six.
 */
const STARTS: Record<Lang, string[]> = {
  en: [
    'The (moon|river|cat|window|garden|city|sea|street|clock|old house|lamp|forest) / is still (awake|asleep|blue|listening|dreaming|warm|singing|waiting|far away|here|open|humming) / I (drink my tea|count the stars|open the door|say nothing|hold my breath|light a candle|close my book|hum a tune|fold a letter|tie my shoes|water the plants|turn the page) / and (wait|smile|breathe|remember|listen|begin|stay|dream|laugh|go on|forget|sing)',
    'Somewhere a (bird|train|child|door|boat|violin|kettle|stranger|dog|lighthouse|poem|fox) / (sings|sleeps|laughs|waits|hums|wakes up|turns|shines|dreams|answers|hides|sighs) / without (me|a name|a map|hurry|fear|a reason|a sound|an end|asking|shoes|words|looking back)',
    'If (snow falls|the lights go out|summer returns|the city goes quiet|the rain stops|the tea gets cold|the wind wakes up|a star falls|the last bus leaves|the garden blooms|nobody calls|the sea is calm) / I will (open a window|put the kettle on|write to you|go outside|light a lamp|sing quietly|find my map|knock on your door|sit by the window|call the cat|take off my watch|tell you a secret) / and (begin again|stay a while|call it home|say no more|forget the time|wait for you|smile|count to a hundred|keep walking|let it go|remember us|believe it)',
    'My (shadow|silence|bicycle|river|song|memory|winter|star|road|boat|joy|old coat) / (walks|sleeps|hums|waits|breathes|drifts|glows|stands|sings|lives|rests|dreams) beside me / and never asks (why|where|how long|my name|what for|for more|when|who I was|if I am lost|about winter|for an answer|what comes next)',
    'Thank you (rain|cat|morning|tea|city|wind|evening|friend|snow|garden|old lamp|sparrow) / for (the quiet|this light|the warm house|laughing|the long talk|your patience|a new day|the right road|the song|a small miracle|the pause|not leaving) / (come back|stay with me|see you|we begin again|sing to me|be warm|wake me up|we will talk|be here|bring the sun|don’t be late|take me along) tomorrow',
    'Dear (winter|Monday|stranger|ocean|silence|future|moon|rain|insomnia|old coat|city|sparrow) / I (kept your secret|lost your letter|am still here|hardly sleep|remember you|saved you a seat|left the light on|am learning to wait|found your umbrella|drink cold tea|forgive you|have a question) / please (write back|don’t go|come for tea|speak softly|sit with me|wait a little|tell me a story|be kind|come closer|don’t forget|stay|knock first)',
    'Nobody told the (snow|sparrow|river|cat|wind|moon|clock|sea|sunflower|rain|piano|fog) / that it is (late|Monday|winter|over|too small|only Tuesday|almost midnight|being watched|not invited|too old|lost|time to stop) / so it (keeps going|sings anyway|comes in|stays|dances|waits for you|glows|takes its time|laughs|goes nowhere|starts again|tells no one)',
    'Before I was (a river|a voice|a road|an echo|an answer|a fire|a tree|a letter|a home|a wave|a story|myself) / I was (a cloud|a whisper|a footstep|a loud song|a question|a spark|a seed|a blank page|an empty room|a drop of rain|a rumour|a knight) / now I (rest|sing|wait for you|remember|grow|keep moving|burn quietly|open slowly|listen|have a name|begin|laugh about it)',
    'In my pocket there is (a key|a ticket|a stone|an acorn|a lighthouse|some wind|September|an old address|a dry leaf|a compass|a button|someone’s dream) / it (opens nothing|remembers the sea|weighs nothing|warms my hand|smells of summer|isn’t mine|knows the way|glows at night|is older than me|waits its turn|hums when I walk|keeps a secret) / and I (hold it tight|smile|walk faster|tell no one|trust it|don’t look back|go home|forget the time|give it to you|listen|let it be|keep it)',
    'Morning (arrives|knocks|comes in|returns|tiptoes in|looks around) / with (cold hands|a wet umbrella|a full basket|a new plan|the first tram|a borrowed song|the smell of bread|a bird on its shoulder|an empty notebook|the sun in its pocket|a warm wind|good news) / and asks for (tea|silence|one more minute|an open window|forgiveness|a story|a little light|a smile|directions|sugar|company|nothing)',
    'Teach me to (fall|wait|sing|shine|float|melt|grow|breathe|fly|forgive|dance|be quiet) / like (snow|a river|the moon|grass|a tree|the sea|a bird|a candle|a cloud|fire|a cat|the wind) / and (not be afraid|expect nothing|never look back|begin again|love small things|stay close|take my time|trust the morning|laugh|stay myself|come home|let go)',
    'Between (sleep|summer|the sky|a word|the door|yesterday|a breath|the shore|a question|the rain|winter|your hand) and (morning|snow|the sea|silence|the window|tomorrow|a sigh|the boat|an answer|the roof|spring|mine) / there is (a small bridge|a quiet room|one minute|a narrow path|an old bench|room for us|an open door|a blank page|a short pause|a whole life|a green island|a secret) / and there (I live|crickets sing|it is always light|nobody hurries|the grass grows|we can be silent|it smells of apples|someone waits|my cat sleeps|a song begins|dreams are kept|it stays warm)',
    'When I am (a tree|a river|rain|a cloud|a street lamp|a bird|a lighthouse|the sea|an old house|a staircase|a song|very old) / come (to visit|early|without an umbrella|with friends|to be silent|barefoot|in winter|for no reason|after work|when you are sad|to laugh|with a book) / I will (wait|shine for you|remember it all|sing softly|be near|guard your sleep|count the birds|tell you stories|be home|keep growing|make some tea|know you)',
    'Tonight the (stars|windows|birds|streets|cats|trees|lamps|roofs|boats|books|clocks|waves) / (are silent|sing|wait|glow|doze|smile|whisper|look up|stay awake|breathe|listen|remember) / and nobody (hurries|argues|leaves|cries|asks why|counts the hours|calls us home|hides|shuts the door|is afraid|knows the end|speaks aloud)',
    'This night is made of (snow|paper|tea|glass|silence|old letters|footsteps|honey|stars|music|smoke|borrowed dreams) / be (careful|gentle|quiet|patient|brave|quick) / it (melts|rings|burns|breaks|hears everything|remembers you|smells of rain|ends soon|hates hurry|tears easily|glows|might sing)',
  ],
  ru: [
    '(Утро|Море|Окно|Лето|Солнце|Озеро|Поле|Небо|Облако|Зеркало|Радио|Дерево) ещё спит / а я уже (пью чай|смотрю в окно|иду к тебе|помню сон|открываю дверь|слушаю дождь|ищу слова|варю кофе|считаю звёзды|пишу письмо|кормлю кота|ловлю свет) / и (тихо|медленно|легко|спокойно|просто|осторожно|честно|долго|опять|почти не|еле слышно|снова) (дышу|жду|улыбаюсь|молчу|пою|мечтаю|смеюсь|вспоминаю|скучаю|танцую|шепчу|верю)',
    'Там где (река|дорога|улица|тропа|зима|ночь|тишина|стена|песня|лестница|тень|карта) (кончается|молчит|поворачивает|начинается|ждёт|спит|исчезает|светится|дремлет|обрывается|прячется|тает) / живёт (кот|воробей|ветер|конь|старик|дождь|сон|фонарь|волшебник|ёж|сверчок|туман) / и (никого не ждёт|пьёт чай|помнит меня|смотрит на луну|поёт по утрам|не знает времени|хранит секрет|считает шаги|верит в весну|ничего не боится|смеётся|пишет стихи)',
    'Если (пойдёт снег|погаснет свет|вернётся лето|замолчит город|кончится дождь|наступит утро|проснётся ветер|остынет чай|опустеет дом|зацветёт сад|уйдёт трамвай|упадёт звезда) / я (открою окно|поставлю чайник|напишу тебе|выйду во двор|зажгу лампу|спою вполголоса|достану карту|погашу экран|постучу к соседям|сяду у окна|позову кота|сниму часы) / и (всё начнётся снова|станет тихо|никуда не денусь|станет светлее|пойду дальше|останусь здесь|улыбнусь|забуду про время|подожду тебя|ничего не скажу|вспомню детство|досчитаю до ста)',
    'Моя (тень|река|птица|тишина|песня|память|улица|зима|звезда|дорога|лодка|радость) / (идёт|летит|спит|поёт|молчит|дышит|живёт|стоит|плывёт|кружит|светит|ждёт) рядом / и ни о чём не (спрашивает|помнит|жалеет|просит|грустит|тревожится|спорит|мечтает|рассказывает|говорит|думает|знает)',
    'Спасибо (дождь|кот|снег|чай|город|ветер|вечер|друг|дом|фонарь|сад|воробей) / за (тишину|это утро|тёплый дом|смех|долгий разговор|свет в окне|терпение|новый день|верный путь|песню|чудо|паузу) / завтра (приходи снова|будет тепло|поговорим|начнём сначала|увидимся|я вернусь|споём вместе|будет светло|помолчим|не опаздывай|выпьем чаю|станет легче)',
    'Здравствуй (зима|море|незнакомец|понедельник|город|луна|бессонница|осень|старый друг|тишина|будущее|воробей) / я (храню твой секрет|жду письма|учусь молчать|всё ещё здесь|почти не сплю|помню тебя|ничего не боюсь|ищу свой зонт|иду навстречу|пью холодный чай|оставляю свет|не тороплюсь) / (напиши мне|не уходи|заходи на чай|говори тише|обними меня|дай знать|подожди немного|садись рядом|расскажи сказку|не забывай|возвращайся|оставайся)',
    'Никто не сказал (снегу|воробью|ветру|коту|дождю|морю|туману|фонарю|времени|трамваю|роялю|сердцу) / что уже (поздно|понедельник|зима|полночь|пора|всё решено|темно|закрыто|тесно|некуда|не сезон|никого нет) / и теперь (здесь светло|здесь шумно|никто не спит|всё сначала|танцует весь двор|пахнет весной|не до сна|всё вокруг поёт|мне смешно|мне спокойно|весь город ждёт|тихо и ясно)',
    'В моём кармане (ключ|билет|камень|орех|маяк|ветер|сентябрь|старый адрес|сухой лист|фантик|компас|чужой сон) / он (помнит море|ничего не весит|греет руку|молчит о главном|давно не мой|звенит на ходу|пахнет летом|ждёт своего часа|знает дорогу|светится ночью|никому не нужен|старше меня) / и я (берегу его|улыбаюсь|иду быстрее|молчу о нём|никому не скажу|верю ему|не оглядываюсь|сжимаю ладонь|иду домой|забываю о времени|дарю его тебе|слушаю его)',
    'Утро (приходит|стучится|входит|возвращается|заглядывает|крадётся) / с (холодными руками|мокрым зонтом|полной корзиной|новым планом|первым трамваем|чужой песней|запахом хлеба|птицей на плече|пустым блокнотом|солнцем в кармане|тёплым ветром|доброй вестью) / и просит (чаю|тишины|ещё минуту|не шуметь|открыть окно|прощения|взять его с собой|сказку|немного света|улыбнуться|не спешить|сахара)',
    'Научи меня (падать|молчать|ждать|петь|светить|плыть|таять|расти|дышать|летать|прощать|танцевать) / как (снег|река|луна|трава|дерево|море|птица|свеча|облако|огонь|кот|ветер) / и (не бояться|ничего не ждать|не оглядываться|начинать сначала|радоваться мелочам|быть рядом|никуда не спешить|не терять себя|верить утру|смеяться|оставаться собой|возвращаться)',
    'Между (небом|домом|сном|летом|снегом|словом|окном|вечером|вдохом|берегом|прошлым|вопросом) и (морем|лесом|утром|зимой|дождём|тишиной|дверью|рассветом|выдохом|лодкой|будущим|ответом) / есть (маленький мост|тихая комната|одна минута|узкая тропа|старая скамейка|место для нас|открытая дверь|пустая страница|короткая пауза|свой язык|целая жизнь|зелёный остров) / там (я живу|поют сверчки|всегда светло|никто не спешит|растёт трава|можно молчать|пахнет яблоками|нас ждут|спит мой кот|начинается песня|хранятся сны|остаётся тепло)',
    'Когда я стану (деревом|рекой|дождём|облаком|фонарём|тишиной|птицей|маяком|морем|старым домом|лестницей|песней) / приходи (в гости|утром|без зонта|с друзьями|помолчать|босиком|зимой|просто так|после работы|в любой день|посмеяться|с книгой) / я буду (ждать|светить тебе|помнить всё|петь вполголоса|рядом|беречь твой сон|считать птиц|молчать о главном|расти|рассказывать сказки|дома|узнавать шаги)',
    'Сегодня (тихо|темно|тепло|снежно|ветрено|пусто|светло|просторно|зябко|ясно|туманно|празднично) / (звёзды|окна|птицы|улицы|коты|деревья|фонари|крыши|лодки|книги|часы|волны) (молчат|поют|ждут|светятся|дремлют|улыбаются|шепчутся|смотрят вверх|не спят|дышат|слушают|вспоминают) / и никто не (торопится|спорит|уходит|плачет|спрашивает|считает время|зовёт домой|прячется|закрывает дверь|боится|помнит зачем|говорит вслух)',
    'Эта ночь сделана из (снега|бумаги|чая|стекла|молчания|старых писем|шагов|мёда|звёзд|музыки|дыма|чужих снов) / (осторожно|не спеши|тише|смотри|не трогай|послушай) / она (тает|звенит|обжигает|бьётся|всё слышит|помнит тебя|пахнет дождём|скоро кончится|не любит спешки|легко рвётся|светится|может запеть)',
    'Не (буди|торопи|зови|ругай|пугай|жди|забывай|прячь|теряй|ищи|отпускай|вини) (зиму|эту реку|моё сердце|старый дом|тишину|воробья|вчерашний день|детство|это слово|луну|море|осень) / пусть (ещё поспит|идёт как идёт|светит|немного побудет|звучит|молчит|растёт|живёт рядом|останется|отдохнёт|дышит|смеётся) / у нас (есть время|впереди вечер|ещё есть чай|одна дорога|всё хорошо|полно дел|тепло|целая жизнь|свои секреты|горит свет|завтра выходной|открыто окно)',
  ],
  he: [
    '(הירח|הנהר|החתול|החלון|הגן|הים|הרחוב|השעון|הבית הישן|היער|הפנס|הענן) / עדיין (ער|ישן|כחול|מקשיב|חולם|חם|שר|מחכה|רחוק|כאן|פתוח|שותק) / ואני (אשתה תה|אספור כוכבים|אפתח את הדלת|אשתוק|אדליק נר|אסגור את הספר|אזמזם מנגינה|אקפל מכתב|אשקה את הפרחים|אהפוך דף|אחכה|אזכור)',
    'אי שם (ציפור|רכבת|ילדה|דלת|סירה|גיטרה|כלבה|מנורה|שועלה|אישה|חתולה|רוח) / (שרה|ישנה|צוחקת|מחכה|מזמזמת|מתעוררת|מסתובבת|זורחת|חולמת|עונה|מסתתרת|נאנחת) / בלי (שם|מפה|חיפזון|פחד|סיבה|רעש|סוף|נעליים|מילים|לשאול|להביט לאחור|למהר)',
    'אם (יירד שלג|יכבה האור|יחזור הקיץ|תשתתק העיר|ייפסק הגשם|יתקרר התה|תתעורר הרוח|ייפול כוכב|יפרח הגן|ייסע האוטובוס האחרון|יירגע הים|איש לא יתקשר) / אני (אפתח חלון|ארתיח מים|אכתוב לך|אצא החוצה|אדליק מנורה|אשיר בשקט|אמצא את המפה|אדפוק על דלתך|אשב ליד החלון|אקרא לחתול|אוריד את השעון|אגלה לך סוד) / (ואתחיל מחדש|ואשאר קצת|ואשכח את הזמן|ואחכה לך|ואחייך|ואספור עד מאה|ואמשיך ללכת|ואניח לזה|ואזכור אותנו|ואאמין בזה|ולא אגיד דבר|ולא אפחד)',
    '(השיר|הנהר|הזיכרון|החורף|הכוכב|הצל|השקט|הרחוב|המעיל|הבית|העץ|הלילה) שלי / (הולך|ישן|מזמזם|מחכה|נושם|זוהר|עומד|שר|חי|נח|חולם|שותק) לידי / ואף פעם לא שואל (למה|איפה|כמה זמן|מה שמי|בשביל מה|מתי|לאן|מי הייתי|אם הלכתי לאיבוד|על החורף|מה יהיה|מי אני)',
    'תודה (לגשם|לחתול|לבוקר|לתה|לעיר|לרוח|לערב|לשלג|לגן|למנורה|לדרור|לירח) / על (השקט|האור הזה|הבית החם|הצחוק|השיחה הארוכה|הסבלנות|היום החדש|הדרך הנכונה|השיר|הנס הקטן|ההפסקה|הלחם החם) / מחר (ניפגש|נתחיל מחדש|נשיר יחד|נדבר|יהיה חם|יהיה אור|נשתוק יחד|נשתה תה|אחזור|יהיה קל יותר|נצא לדרך|נצחק)',
    'שלום (חורף|יום שני|ים|שקט|עתיד|ירח|גשם|נדודי שינה|מעיל ישן|דרור|סתיו|ערפל) / (שמרתי על הסוד שלך|איבדתי את המכתב|אני עדיין כאן|כמעט לא ישנתי|זכרתי אותך|שמרתי לך מקום|השארתי את האור|מצאתי את המטרייה|שתיתי תה קר|סלחתי לך|חיכיתי לך|לא שכחתי) / בבקשה (לא ללכת|לבוא לתה|לדבר בשקט|לשבת לידי|לחכות קצת|לספר לי סיפור|להתקרב|לא לשכוח|להישאר|לדפוק קודם|לכתוב לי|לחזור)',
    'איש לא סיפר (לשלג|לדרור|לנהר|לחתול|לירח|לשעון|לים|לגשם|לפסנתר|לערפל|לפנס|ללב) / שכבר (מאוחר|יום שני|חורף|הכול נגמר|חצות|סגור|חשוך|צפוף|אין לאן|אין איש|הגיע הזמן|הכול הוחלט) / אז הוא (ממשיך|שר בכל זאת|נכנס|נשאר|רוקד|מחכה לך|זוהר|צוחק|לא ממהר|מתחיל מחדש|לא מגלה|חולם)',
    'בכיס שלי יש (מפתח|כרטיס|בלוט|מגדלור|ספטמבר|עלה יבש|מצפן|כפתור|חלום זר|כוכב|פתק|חול) / הוא (לא פותח כלום|זוכר את הים|לא שוקל דבר|מחמם לי את היד|מריח כמו קיץ|כבר לא שלי|מכיר את הדרך|זוהר בלילה|זקן ממני|מחכה לתורו|מזמזם כשהולכים|שומר סוד) / ואני (אחזיק בו חזק|אחייך|אלך מהר יותר|לא אגלה לאיש|אסמוך עליו|לא אביט לאחור|אלך הביתה|אשכח את הזמן|אתן אותו לך|אקשיב|אניח לו|אשמור עליו)',
    'הבוקר (מגיע|דופק|נכנס|חוזר|מתגנב|מציץ) / עם (ידיים קרות|מטרייה רטובה|סל מלא|תוכנית חדשה|הרכבת הראשונה|שיר שאול|ריח של לחם|ציפור על הכתף|מחברת ריקה|שמש בכיס|רוח חמה|בשורה טובה) / ומבקש (תה|שקט|עוד דקה|חלון פתוח|סליחה|סיפור|קצת אור|חיוך|סוכר|חברה|לא להרעיש|לא למהר)',
    'בין (השינה|הקיץ|השמיים|המילה|הדלת|האתמול|הנשימה|החוף|השאלה|הגשם|החורף|היד שלך) ובין (הבוקר|השלג|הים|השקט|החלון|המחר|האנחה|הסירה|התשובה|הגג|האביב|היד שלי) / יש (גשר קטן|חדר שקט|דקה אחת|שביל צר|ספסל ישן|מקום לשנינו|דלת פתוחה|דף ריק|הפסקה קצרה|חיים שלמים|אי ירוק|סוד) / ושם (הבית שלי|שרים צרצרים|תמיד אור|איש לא ממהר|צומח דשא|מותר לשתוק|יש ריח של תפוחים|מישהו מחכה|ישן החתול שלי|מתחיל שיר|נשמרים חלומות|נשאר חם)',
  ],
  fr: [
    '(La lune|La rivière|La ville|La rue|La mer|La maison|La lampe|La forêt|La nuit|La neige|La porte|La montagne) / (dort encore|écoute|rêve|chante|attend|respire|murmure|brille|se tait|sourit|veille|hésite) / et moi je (bois mon thé|compte les étoiles|pousse la porte|ne dis rien|retiens mon souffle|ferme mon livre|cherche mes mots|plie une lettre|regarde par la fenêtre|tourne la page|fredonne|me souviens)',
    'Quelque part (un oiseau|un train|un enfant|un bateau|un violon|un inconnu|un chien|un phare|un poème|un renard|un chat|un moineau) / (chante|dort|rit|attend|fredonne|se réveille|tourne|brille|rêve|répond|se cache|soupire) / sans (moi|nom|carte|hâte|peur|raison|bruit|fin|chaussures|mots|rien dire|se retourner)',
    'Si (la neige tombe|la lumière s’éteint|l’été revient|la ville se tait|la pluie cesse|le thé refroidit|le vent se lève|une étoile tombe|le dernier bus s’en va|le jardin fleurit|personne n’appelle|la mer est calme) / je (t’écrirai|sortirai|mettrai l’eau à chauffer|chanterai tout bas|chercherai ma carte|frapperai à ta porte|m’assiérai à la fenêtre|rappellerai le chat|poserai ma montre|te dirai un secret|rallumerai la lampe|marcherai jusqu’à toi) / et (tout recommencera|je resterai un peu|je sourirai|j’oublierai l’heure|je t’attendrai|la nuit sera douce|je compterai jusqu’à cent|rien ne pressera|je n’aurai plus peur|nous serons deux|je me souviendrai|il fera clair)',
    'Ma (rue|rivière|chanson|mémoire|maison|route|barque|joie|fenêtre|guitare|lampe|planète) / (dort|rêve|attend|respire|chante|veille|danse|brille|se tait|voyage|sourit|tremble) près de moi / et ne demande jamais (pourquoi|où|combien de temps|mon nom|à quoi bon|davantage|quand|qui j’étais|si je suis loin|de réponse|la suite|mon âge)',
    'Merci (la pluie|le chat|le matin|le thé|la ville|le vent|le soir|la neige|le jardin|la lampe|le moineau|la lune) / pour (le silence|cette lumière|la maison tiède|les rires|la longue conversation|ta patience|ce jour nouveau|le bon chemin|la chanson|ce petit miracle|la pause|le pain chaud) / demain (reviens|reste avec moi|on se verra|on recommence|chante pour moi|réveille-moi|on parlera|sois là|apporte le soleil|ne tarde pas|emmène-moi|il fera beau)',
    'Cher (hiver|lundi|inconnu|océan|silence|avenir|vieux manteau|moineau|brouillard|voisin|mois de mai|réverbère) / je (garde ton secret|n’ai pas lu ta lettre|suis encore là|ne dors presque plus|me souviens de toi|t’ai gardé une place|laisse la lumière|sais attendre|cherche ton parapluie|bois du thé froid|te pardonne|voudrais comprendre) / s’il te plaît (écris-moi|ne pars pas|viens prendre le thé|parle doucement|assieds-toi|attends un peu|raconte-moi une histoire|approche|n’oublie pas|reste|frappe avant d’entrer|reviens)',
    'Le matin (arrive|frappe|entre|revient|se glisse|regarde) / avec (les mains froides|un parapluie mouillé|un panier plein|un nouveau plan|le premier tramway|une chanson empruntée|l’odeur du pain|un oiseau sur l’épaule|un carnet vide|le soleil en poche|un vent tiède|de bonnes nouvelles) / et demande (du thé|le silence|encore une minute|une fenêtre ouverte|pardon|une histoire|un peu de lumière|un sourire|son chemin|du sucre|de la compagnie|l’heure)',
    'Apprends-moi à (tomber|attendre|chanter|briller|flotter|fondre|grandir|respirer|voler|pardonner|danser|me taire) / comme (la neige|la rivière|la lune|l’herbe|un arbre|la mer|un oiseau|une bougie|un nuage|le feu|un chat|le vent) / et à (ne pas avoir peur|ne rien attendre|recommencer|aimer les petites choses|rester près de toi|prendre mon temps|croire au matin|rire|rester moi-même|rentrer|lâcher prise|ne pas me retourner)',
    'Quand je serai (un arbre|une rivière|la pluie|un nuage|un réverbère|un oiseau|un phare|la mer|une maison|un escalier|une chanson|le vent) / viens (me voir|tôt|sans parapluie|avec des amis|te taire|pieds nus|en hiver|sans raison|après le travail|quand tu es triste|rire|avec un livre) / je (t’attendrai|brillerai pour toi|me souviendrai de tout|chanterai tout bas|serai tout près|veillerai sur toi|compterai les oiseaux|te raconterai des histoires|serai chez moi|grandirai encore|ferai du thé|te reconnaîtrai)',
    'Cette nuit est faite de (neige|papier|thé|verre|silence|vieilles lettres|plumes|miel|poussière|musique|fumée|rêves) / (doucement|attention|patience|chut|courage|lentement) / elle (fond|sonne|brûle|se brise|entend tout|se souvient de toi|sent la pluie|finit bientôt|déteste la hâte|se déchire|brille|va chanter)',
  ],
}
/** One tile: a word, or a gap with everything that fits. */
export type Piece = { word: string; fits?: string[] }
const read = (s: string, random: () => number): Piece[][] =>
  s.split(' / ').map((line) => [...line.matchAll(/\(([^)]+)\)|[^\s()]+/g)].map((m) => (m[1] ? { word: '', fits: shuffled(m[1].split('|'), random) } : { word: m[0] })))
export const starts = (lang: Lang, random = Math.random) => STARTS[lang].map((s) => read(s, random))

/** Puts tiles into even lines: whatever is about as high as its neighbour belongs to the same line. `wide` = how wide each word is. */
export const STEP = 48
export function tidy<T extends { x: number; y: number }>(tiles: T[], width: number, wide: (tile: T) => number): T[] {
  const lines: T[][] = []
  for (const tile of [...tiles].sort((a, b) => a.y - b.y)) {
    const line = lines[lines.length - 1]
    if (line && tile.y - line[0].y < STEP * 0.6) line.push(tile)
    else lines.push([tile])
  }
  let row = 0
  return lines.flatMap((line) => {
    let x = 18
    const out = line.sort((a, b) => a.x - b.x).map((tile) => {
      const w = wide(tile)
      if (x > 18 && x + w > width - 10) { x = 18; row++ }
      const next = { ...tile, x: x / width, y: 22 + row * STEP }
      x += w + 8
      return next
    })
    row++
    return out
  })
}
