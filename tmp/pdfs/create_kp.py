from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit, ImageReader

P='output/pdf/kp-kovorking-fabrika.pdf'
pdfmetrics.registerFont(TTFont('R','C:/Windows/Fonts/arial.ttf'))
pdfmetrics.registerFont(TTFont('B','C:/Windows/Fonts/arialbd.ttf'))
W,H=595,842
c=canvas.Canvas(P,pagesize=(W,H))
ink=HexColor('#242b2c'); muted=HexColor('#657071'); orange=HexColor('#ff9800'); paper=HexColor('#f2f3f0'); white=HexColor('#ffffff'); pale=HexColor('#dce3e2')
def txt(x,y,s,size=11,font='R',col=ink):
 c.setFillColor(col); c.setFont(font,size); c.drawString(x,y,s)
def wrap(x,y,s,width=480,size=11,leading=16,col=ink,font='R'):
 for line in simpleSplit(s,font,size,width): txt(x,y,line,size,font,col); y-=leading
 return y
def rect(x,y,w,h,color,r=14):
 c.setFillColor(color); c.roundRect(x,y,w,h,r,fill=1,stroke=0)
def base(n,tag):
 c.setFillColor(paper); c.rect(0,0,W,H,fill=1,stroke=0)
 txt(42,805,'NAKLIKAY',11,'B'); c.setFillColor(orange); c.circle(115,809,3,fill=1,stroke=0)
 txt(42,30,tag,9,'R',muted); txt(530,30,f'{n:02}',9,'B',muted)
def title(y,s,sub=None):
 txt(42,y,s,25,'B')
 if sub: wrap(42,y-27,sub,500,11,16,muted)
def card(x,y,w,h,num,head,body):
 rect(x,y,w,h,white); txt(x+18,y+h-29,num,10,'B',orange); txt(x+18,y+h-56,head,14,'B'); wrap(x+18,y+h-78,body,w-36,10.5,15,muted)
base(1,'КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ')
txt(42,746,'ПРОДВИЖЕНИЕ',10,'B',muted)
txt(42,700,'Коворкинг',38,'B'); txt(42,654,'FАБРИКА',38,'B')
wrap(43,616,'Подготовка лендинга и привлечение арендаторов через Яндекс Карты и Яндекс Директ.',470,13,19,muted)
c.drawImage(ImageReader(r'C:\Users\user\.codex\generated_images\01a231db-40c0-7033-9a2b-314836a38e3f\exec-02957532-cac7-4446-a19f-1a10fa740b23.png'),42,202,width=511,height=383,mask='auto')
txt(42,157,'РЕКЛАМНАЯ СТРАТЕГИЯ  /  ПОДГОТОВКА САЙТА',10,'B',muted)
c.showPage()
base(2,'ПОДГОТОВКА САЙТА')
title(755,'Страница для рекламы','Одностраничный лендинг на поддомене на основе материалов действующего сайта.')
card(42,514,245,133,'01','Первый экран','Уберу слайдер и опрос, которые отвлекают посетителя от заявки.')
card(308,514,245,133,'02','Главное предложение','Вынесу в заголовок первый месяц аренды офиса бесплатно.')
card(42,362,245,133,'03','Содержание и дизайн','Соберу преимущества и фотографии помещений, обновлю оформление.')
card(308,362,245,133,'04','Квиз QIIZ','Подключу квиз для подбора помещения и сбора заявок.')
rect(42,213,511,119,pale)
txt(61,300,'УСЛОВИЯ АКЦИИ',10,'B',muted)
wrap(61,275,'Для новых клиентов при аренде офиса от 30 м² на 12 месяцев.',470,12,17,ink,'B')
wrap(61,244,'Квиз поможет уточнять потребности клиента и оценивать качество обращений для оптимизации рекламы.',470,10,14,muted)
c.showPage()
base(3,'РЕКЛАМНАЯ СТРАТЕГИЯ')
title(755,'Каналы продвижения','Основной фокус - Яндекс Карты и Яндекс Директ.')
items=[('01','Приоритетное размещение','Выделю коворкинг среди организаций на Яндекс Картах.'),('02','Карты и список организаций','Настрою рекламу в Яндекс Директе для показов на Картах и в списке организаций Яндекс Поиска.'),('03','Точки на карте','Выделю подходящие районы и настрою рекламу на людей, которые регулярно там бывают.'),('04','Запросы с геопривязкой','При достаточном спросе запущу объявления по запросам с метро, улицей, проспектом или микрорайоном.'),('05','Avito Ads - тест','Аккуратно протестирую рекламу для людей, которые ищут офис, предлагая коворкинг как более доступную альтернативу.')]
y=654
for num,head,body in items:
 rect(42,y-89,511,78,white,12); txt(60,y-38,num,11,'B',orange); txt(99,y-35,head,13,'B'); wrap(99,y-54,body,430,10,14,muted); y-=100
c.showPage()
base(4,'КЕЙС И СТОИМОСТЬ УСЛУГ')
title(755,'Цифры и стоимость')
rect(42,525,511,184,white)
txt(61,681,'КЕЙС HEADWAY  /  МОСКВА-СИТИ',10,'B',muted)
txt(61,650,'2 216 ₽',27,'B'); txt(61,629,'средняя стоимость заявки',10,'R',muted)
txt(291,650,'3 129 ₽',24,'B'); txt(291,629,'квалифицированная заявка',10,'R',muted)
wrap(61,600,'Январь-октябрь 2026: 319 155 ₽ без НДС, 144 заявки, 102 квалифицированные и 36 оплаченных заказов. Рекламный расход на заказ - 8 865 ₽.',465,10,14)
txt(61,543,'Источник: seo-gravity.ru/project/headway/kontekstnaya-reklama/',8.5,'R',muted)
c.linkURL('https://seo-gravity.ru/project/headway/kontekstnaya-reklama/',(60,540,500,555),relative=0)
txt(42,491,'Мои услуги',21,'B'); txt(42,464,'Первый месяц - 30 000 ₽',13,'B')
wrap(42,444,'Со второго месяца - 30 000 ₽ плюс бонус по прогрессивной шкале:',500,10.5,15,muted)
rows=[('До 100 000 ₽ включительно','0%'),('Свыше 100 000 до 300 000 ₽','15%'),('Свыше 300 000 до 700 000 ₽','12%'),('Свыше 700 000 до 1 500 000 ₽','7%'),('Свыше 1 500 000 до 3 000 000 ₽','4%'),('Свыше 3 000 000 ₽','3%')]
y=407
for a,b in rows:
 c.setStrokeColor(HexColor('#d9ddda')); c.line(42,y-9,553,y-9); txt(44,y,a,10); txt(510,y,b,10,'B'); y-=28
wrap(42,211,'Процент начисляется только на часть бюджета внутри диапазона. Например, при бюджете 150 000 ₽ бонус составляет 7 500 ₽, стоимость услуг - 37 500 ₽.',510,10,14)
wrap(42,164,'Рекламный бюджет оплачивается отдельно. Результаты кейса предоставлены исполнителем и не гарантируют аналогичных показателей.',510,9,13,muted)
c.save()

