from pathlib import Path
import re,html
p=Path('blog/prodvizhenie-detskoy-onlayn-shkoly/index.html'); s=p.read_text(encoding='utf8'); q=Path(r'C:\Users\user\Desktop\prompt-codex-detskaya-onlayn-shkola.md').read_text(encoding='utf8')
parts=q.split('\n\n')
def get(prefix):
 a=[x.strip() for x in parts if x.strip().startswith(prefix)]
 assert len(a)==1,(prefix,len(a))
 return a[0]
def fmt(x):
 x=html.escape(x,quote=False); x=re.sub(r'(?<=\d) (?=\d{3}(?:\D|$))','&nbsp;',x); return x
def para(prefix): return '<p>'+fmt(get(prefix))+'</p>'
def block(start,end):
 x=q[q.index(start):q.index(end,q.index(start))].strip(); return ''.join('<p>'+fmt(t.strip())+'</p>' for t in x.split('\n\n') if t.strip())
def table(prefix):
 t=get(prefix); rows=[list(map(str.strip,line.strip().strip('|').split('|'))) for line in t.splitlines() if line.startswith('|')]; head=rows[0]; rows=rows[2:]; return '<div class="article-table-wrap"><table class="article-table"><thead><tr>'+''.join('<th>'+fmt(c)+'</th>' for c in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td data-label="'+html.escape(head[i],quote=True)+'">'+fmt(c)+'</td>' for i,c in enumerate(row))+'</tr>' for row in rows)+'</tbody></table></div>'
def replace_p(prefix,new):
 global s
 pat=r'<p(?:\s[^>]*)?>(?:(?!</p>).)*?'+re.escape(prefix)+r'(?:(?!</p>).)*?</p>'; s,n=re.subn(pat,lambda m:new,s,count=1,flags=re.S); assert n==1,prefix
def after_p(prefix,new):
 global s
 pat=r'(<p(?:\s[^>]*)?>(?:(?!</p>).)*?'+re.escape(prefix)+r'(?:(?!</p>).)*?</p>)'; s,n=re.subn(pat,lambda m:m.group(1)+new,s,count=1,flags=re.S); assert n==1,prefix
def after_heading(id,new):
 global s
 pat=r'(<h[23] id="'+re.escape(id)+r'">.*?</h[23]>)'; s,n=re.subn(pat,lambda m:m.group(1)+new,s,count=1,flags=re.S); assert n==1,id
def insert_before_heading(id,new):
 global s
 idx=s.index('<h2 id="'+id+'"');s=s[:idx]+new+s[idx:]
def section_p(id,i,new):
 global s
 start=s.index('id="'+id+'"'); end=re.search(r'<h[23] ',s[start:]); end=start+end.start() if end else len(s); sub=s[start:end]; ms=list(re.finditer(r'<p(?: [^>]*)?>.*?</p>',sub,re.S)); assert len(ms)>i,(id,i,len(ms)); m=ms[i]; sub=sub[:m.start()]+new+sub[m.end():]; s=s[:start]+sub+s[end:]
def h3(id,title):return '<h3 id="'+id+'">'+title+'</h3>'
# Navigation after key points
nav=table('| Ситуация | Первое действие |')
nav=re.sub(r'\[([^]]+)\]\((#[^)]+)\)',r'<a href="\2">\1</a>',nav)
pos=s.index('</aside>',s.index('<aside class="content-key-point"'))+len('</aside>');s=s[:pos]+'<p><strong>С чего начать в вашей ситуации</strong></p>'+nav+s[pos:]
# Summary qualification
after='Если экономика курса позволяет тратить на рекламу только 12&nbsp;000 рублей на ученика, этот сценарий не подходит для масштабирования.'
pos=s.index('</li>',s.index('15&nbsp;000',s.index('<aside class="content-key-point"')));s=s[:pos]+' '+after+s[pos:]
# Directions table then example
start=s.index('id="section-kak-razlichayutsya-napravleniya-i-auditorii"'); pos=s.index('</table></div>',start)+len('</table></div>');s=s[:pos]+para('Далее разберем условный проект:')+s[pos:]
replace_p('Telegram и тематические',para('Тематические родительские сообщества подходят'))
replace_p('Если есть измеримый спрос',para('Если в Вордстате есть спрос'))
s=s.replace('>Как подготовить Яндекс Директ</h2>','>Реклама детской онлайн-школы в Яндекс Директе</h2>')
after_p('Сначала отделите программы',para('Для условной школы английского разделим')+table('| Намерение | Примеры запросов |')+para('Запросы по возрасту и формату можно'))
replace_p('Первая гипотеза для поиска',para('Для Поиска подготовьте две гипотезы'))
after_p('Для автоматической стратегии выберите',para('Перед запуском оцените, сколько событий')+para('Если условная школа набирает 10 учеников')+para('При первом разборе кампании выгрузите'))
after_p('Родителю нужны возраст',h3('section-primer-pervogo-ekrana-kursa','Пример первого экрана курса')+block('У условной школы английского первый экран','После отправки формы объясните')+'<p>После отправки формы объясните следующий шаг: когда и как менеджер свяжется, как подтвердить запись, что подготовить к уроку. Проверьте сообщение на мобильном устройстве и убедитесь, что заявка действительно попадает в CRM.</p>')
replace_p('В опубликованном кейсе онлайн-школы логопедии',para('Агентство «Невский Маркетинг»'))
replace_p('Например, из 100 обращений',para('Из 100 обращений условной школы')+'<p>Обращение - уникальный лид по согласованному правилу дедупликации, оплата - первая оплата нового ученика, а не число транзакций. Дубли учитывайте отдельно. Если один родитель оформляет обучение двум детям, заранее определите правило сопоставления заявок и учеников; пример предполагает одного ученика на обращение.</p>')
after_p('Напоминание о занятии должно', '<p><strong>Что спросить у родителя и что написать после записи</strong></p>'+para('При квалификации выясните')+para('Пример напоминания:')+para('Пример сообщения после урока:')+para('Это шаблоны, а не гарантия'))
replace_p('В отчете об офлайн-конверсиях',para('При стандартном импорте офлайн-данных'))
# cheap lead example before funnel heading
insert_before_heading('section-keysy-byudzhety-i-tsena-obrascheniya',h3('section-pochemu-deshevye-zayavki-ne-vsegda-vygodny','Почему дешевые заявки не всегда выгодны')+para('Рассмотрим два условных канала')+table('| Показатель | Канал А | Канал Б |')+para('Хотя заявка из канала Б'))
for old,new in [('В опубликованном в 2024 году кейсе', '20 февраля 2024 года издание ED Tech'),('В опубликованном в октябре 2026 года кейсе','12 октября 2026 года агентство Everest'),('В кейсе онлайн-курсов программирования','25 августа 2026 года интернет-маркетолог')]: replace_p(old,para(new))
replace_p('Предположим, школе нужны 10 оплат',para('У условной школы английского есть десять'))
replace_p('Для 10 оплат потребуется 40',para('Чтобы получить 10 новых учеников'))
replace_p('Если заявка стоит 2500','<p>Если заявка стоит 2500&nbsp;рублей при прежних конверсиях, бюджет на 10 оплат вырастет до 250&nbsp;000&nbsp;рублей. Реальные конверсии узнайте после отслеживания обращений и завершения достаточного числа сделок.</p>')
replace_p('Сопоставьте привлечение с экономикой','<p><a href="#section-dopustimaya-stoimost-zayavki-i-uchenika">Сравните этот бюджет с допустимой стоимостью ученика, рассчитанной ниже</a>. Именно она определяет, можно ли масштабировать кампанию.</p>')
s=s.replace('>Прогноз рекламного бюджета на 2027 год</h2>','>Три сценария рекламного бюджета на 2027 год</h2>')
after_p('В оптимистичном сценарии 100 заявок','<p>Это расчет с округлением количества заявок вверх, а не обещание десяти оплат. Сценарий предполагает, что конверсии и CPL не меняются при увеличении расходов.</p>')
replace_p('Рассчитайте выручку за срок обучения',para('В условном проекте ученик платит'))
replace_p('Например, 10&nbsp;000&nbsp;рублей в месяц',para('В рабочем сценарии конверсия обращения')+para('Чтобы уложиться в лимит при CPL'))
after_p('Если средняя продолжительность обучения уменьшается',h3('section-shablon-rascheta-byudzheta','Шаблон расчета бюджета для своей школы')+para('Заполните таблицу собственными данными')+table('| Показатель | Пример | Как рассчитать |')+para('Если школа не имеет надежной статистики'))
# test and FAQ
start=s.index('<ol>',s.index('id="section-kak-provesti-test-i-ispravlyat-problemy"'));end=s.index('</ol>',start)+5
seq=get('1. Определите программу, свободные места').splitlines();s=s[:start]+'<ol>'+''.join('<li>'+fmt(re.sub(r'^\d+\.\s*','',x))+'</li>' for x in seq if re.match(r'^\d+\.',x))+'</ol>'+h3('section-diagnostika-reklamy-i-prodazh','Диагностика рекламы и продаж')+table('| Симптом | Что проверить | Что изменить |')+s[end:]
replace_p('Сезонность проверяйте по собственной статистике','<p>Для экзаменационных программ используйте отдельный план <a href="/blog/reklama-kursov-podgotovki-k-ege-i-oge/" target="_blank" rel="noopener noreferrer">продвижения курсов подготовки к ЕГЭ и ОГЭ</a>: срок набора и цикл решения отличаются от регулярных языковых и творческих занятий.</p>')
faq='<h2 id="section-chastye-voprosy-detskaya-shkola">Частые вопросы о рекламе детской онлайн-школы</h2>'
for i,(title,prefix) in enumerate([('Можно ли запускать Яндекс Директ без CRM?','Да, если заявок немного'),('Нужно ли делать пробное занятие бесплатным?','Нет. Бесплатный урок снижает'),('Какие показатели запросить у подрядчика по рекламе?','Запросите расходы на рекламу с указанием'),('Как учитывать окупаемость, если родители платят помесячно?','Считайте рекламный расход в момент')],1):faq+=h3('section-vopros-detskaya-shkola-'+str(i),title)+para(prefix)
pos=s.index('<aside class="article-author"');s=s[:pos]+faq+s[pos:]
# captions
for before,after in [('Как родителю оценить программу, возраст и расписание онлайн-занятий','Родитель выбирает программу по возрасту, уровню ребенка и условиям занятий'),('Как сравнивать заявки из поиска и рекламной сети','Поиск и РСЯ решают разные задачи, поэтому их результаты нужно сравнивать по качеству обращений'),('Как проверить заявку и проследить запись на урок и оплату','Запись на пробный урок еще не означает посещение и покупку курса'),('Пример расчета бюджета и стоимости привлечения ученика','При CPL 1500 рублей и конверсии в оплату 10% рекламная стоимость ученика составляет 15&nbsp;000 рублей')]:
 old='<figcaption>'+before+'</figcaption>'; assert old in s;s=s.replace(old,'<figcaption>'+after+'</figcaption>',1)
p.write_text(s,encoding='utf8',newline='')
print('Готово')

