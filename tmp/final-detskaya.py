from pathlib import Path
import re
p=Path('blog/prodvizhenie-detskoy-onlayn-shkoly/index.html');s=p.read_text(encoding='utf8')
def row(match,cells):
 global s
 pattern=r'<tr>(?:(?!</tr>).)*?'+re.escape(match)+r'(?:(?!</tr>).)*?</tr>'
 def f(m):
  old=m.group(); labels=re.findall(r'<td data-label="([^"]+)"',old); assert len(labels)==len(cells),(match,labels);return '<tr>'+''.join('<td data-label="'+k+'">'+v+'</td>' for k,v in zip(labels,cells))+'</tr>'
 s,n=re.subn(pattern,f,s,count=1,flags=re.S);assert n==1,match
row('>Telegram<',['Родительские сообщества','Знакомство с программой и преподавателем','Доступ к тематической аудитории','Проверка правового статуса площадки, маркировка и отдельный учет обращений'])
row('Детская онлайн-школа, 2024',['Детская онлайн-школа, 20 февраля 2024','Директ, два месяца, Россия и другие страны','Бюджет не раскрыт; заявка снизилась с 3968 до 1310 ₽','Качественный лид снизился с 29&nbsp;761 до 8962 ₽; продажи не раскрыты','Критерии качества не опубликованы; старый кейс'])
row('Подготовка к экзаменам, октябрь 2026',['Подготовка к экзаменам, 12 октября 2026','Директ: Поиск, РСЯ, ретаргетинг и Мастер кампаний, 6 недель','488&nbsp;000 ₽; 1690 заявок; около 289 ₽ за заявку','1048 целевых обращений, около 466 ₽; 252 продажи, около 1937 ₽ за продажу','Экзаменационная аудитория; критерии качества и полная экономика не раскрыты'])
row('Программирование для детей 8-16 лет, август 2026',['Программирование для детей 8-16 лет, 25 августа 2026','Поиск, Директ и VK, 4 месяца','Расход и абсолютное число заявок не раскрыты','Заявки по всем каналам выросли на 74%; совокупный CPL Директа и VK снизился на 33%','Нельзя вычислить цену заявки или ученика'])
s=s.replace('<a href="../nastroyka-reklamy-onlayn-shkoly/" target="_blank" rel="noopener noreferrer">Единая перфоманс-кампания</a>','Единая перфоманс-кампания')
s=s.replace('Выбирайте формат по доступному контролю','<a href="../nastroyka-reklamy-onlayn-shkoly/" target="_blank" rel="noopener noreferrer">Настройка рекламы онлайн-школы</a> зависит от формата кампании. Выбирайте формат по доступному контролю',1)
x='При стандартном импорте офлайн-данных';pos=s.index('<p>',s.index(x));s=s[:pos]+'<p><a href="../skvoznaya-analitika-yandex-direkt/" target="_blank" rel="noopener noreferrer">Сквозная аналитика</a> помогает сопоставить расходы и оплаты по источникам.</p>'+s[pos:]
x='Если школа не имеет надежной статистики';pos=s.index('</p>',s.index(x))+4;s=s[:pos]+'<p>Для пересчета используйте <a href="/tools/raschet-byudzheta-reklamy/" target="_blank" rel="noopener noreferrer">калькулятор рекламного бюджета</a> и <a href="/tools/stoimost-lida/" target="_blank" rel="noopener noreferrer">калькулятор стоимости лида</a>. Показатели квалификации и стоимости ученика берите из таблицы выше и собственной CRM.</p>'+s[pos:]
p.write_text(s,encoding='utf8',newline='')
