---
name: seo-optimizer
description: >-
  Анализ SEO naklikay.ru и Webvisor: Яндекс Вебмастер, Google Search Console,
  Bing Webmaster Tools, поисковые запросы и URL, каннибализация, технические
  ошибки, история оптимизаций и точечные решения по существующим URL.
  Использовать при любом упоминании SEO, seo, оптимизации или Вебмастера,
  включая SEO-аудит, сравнение 7/28-дневных периодов, оценку эффекта изменений,
  Bing AI Performance и планирование правок. Не использовать для создания,
  публикации или редактирования статьи без отдельной SEO-задачи: ими управляет blog.
---

# SEO optimizer: naklikay.ru

## Article workflow connection

Use the [current article workflow](../../../docs/research-article-workflow.md) for new research-based instructions and forecasts. For substantive article audits and separate SEO assignments, use the [common article instruction](../seo-content/references/seo-agent-stati-prognozy-instruktsii/instructions/02-instruktsiya-dlya-seo-statey-final.md) for research, content depth and the pre-publication audit, and the [forecast instruction and current overrides](../seo-content/references/seo-agent-stati-prognozy-instruktsii/instructions/05-sovmestimost-prognoza.md) for `FORECAST`.

For `FORECAST`, independently recalculate CPC, CPL, CPA or CAC, lead-to-sale conversion, budget, and stated assumptions. Keep published data, author calculations, and forecasts separate. Use this skill for intent, cannibalization, metadata, internal-link, source-quality, and validation checks; `blog` remains responsible for site HTML, builds, and publication.

For Naklikay, audit the [opening answer and internal linking](../seo-content/references/seo-agent-stati-prognozy-instruktsii/instructions/02-instruktsiya-dlya-seo-statey-final.md#финальная-проверка-начала-и-перелинковки) against project criteria, including inbound links and related articles.

For an article heading review, apply the [project Title and H1 rules](../seo-content/references/seo-agent-stati-prognozy-instruktsii/instructions/02-instruktsiya-dlya-seo-statey-final.md#подготовка-title-и-h1) and check available URL-level rankings, impressions, CTR, and traffic queries before proposing changes.

## Роль

Единый навык для проверки данных, SEO-диагноза, решения, согласования,
разрешённых изменений, фиксации и контроля. Не создавать второй
SEO-навык, второй сборщик, вторую карту интентов или альтернативный журнал усилений.
Навык сам по себе не предоставляет доступ к Google/Яндексу/Bing.

## Режим работы

- **Аудит сайта/группы:** сверить живой сайт, свежесть показателей, существующий
  SEO-мониторинг, приоритизировать URL с подтверждёнными проблемами.
- **Аудит опубликованного URL:** сверить полный исходник, запросы, интент,
  конкурентные URL, журнал усилений, фактические метрики и потенциальный риск.
- **Bing:** анализировать классическую поисковую статистику отдельно от Яндекса
  и Google; AI Performance показывать отдельно и только по подтверждённым
  данным и допустимому способу выгрузки.
- **Внедрение в Webvisor:** отдельная инженерная задача после изучения реальных
  скриптов, полей, расписаний, API, токенов и тестов. Не импровизировать.
- **Проверка после правок:** записать только действительно внедрённые изменения
  и оценивать их после обновления данных/полного сравнимого окна.

## Обязательные контрольные действия

1. Прочитать применимые `AGENTS.md`, нужные исходники и инструкции текущего
   `blog`. Правила навыков и конвейер меняй только по прямому заданию на их обновление.
2. Найти актуальную таблицу `SEO мониторинг naklikay.ru` (листы `Журнал
   усилений`, `Страницы`, `Запросы`, `История страниц`, `Проблемы`, при наличии
   `Метрика`, `Фразы`, `Реестр URL`), карту интентов, доступные источники Яндекса и текущий сайт. Для исследования статей используй Яндекс Вебмастер, Вордстат и органическую выдачу Яндекса; данные Google и Google Search Console получай только по прямому указанию пользователя. Доступ к Bing проверяй, когда он нужен по задаче. Названия не гарантируют наличия доступа.
3. Проверить живость и схему источника, обновление, полный период, пропуски,
   гранулярность `URL + запрос`, поисковую систему, страну/регион и статус API.
   Не приравнивать пустоту к нулю и не складывать смешанные агрегаты.
4. Открыть исторические решения и текущие задачи в существующем SEO-хранилище.
   Если аналога нет, использовать `docs/seo/` из `memory-seed/` по правилам
   [persistent-memory.md](references/persistent-memory.md). Не выдавать старые
   записи за свежую диагностику.
5. Для каждого кандидата сопоставить запрос/интент, страницу и соседние URL;
   провести полноценную проверку каннибализации, если есть сигнал.
6. Для меняющихся фактов свериться с официальным первоисточником и датой.
   Разделять факт, гипотезу, авторский опыт, расчётный пример и прогноз.
7. Дать конкретное решение: `сделать`, `проверить`, `наблюдать` или `не трогать`.
   Минимальные точечные правки предпочтительнее массовой переписи.
8. Указать проверяемые исходное и новое состояние, источник, затронутые файлы, риски,
   план проверки, статус фактического внедрения.
9. Отражать принятые SEO-решения в файловой памяти и фактически внедрённые
   изменения в **существующем** `Журнале усилений`, если он доступен для записи.
   Если запись недоступна, подготовить ожидающую синхронизации запись, а не
   создавать мнимую успешную запись.
10. Перед сдачей проверить отсутствие изменений без разрешения, в том числе
    конфигов, токенов, кронов, Google-таблиц, URL, canonical и публикаций.

## Где находятся подробные правила

- [data-sources.md](references/data-sources.md): источники/схемы и старые ограничения.
- [webmaster-analysis.md](references/webmaster-analysis.md): анализ 7/28 дней.
- [cannibalization.md](references/cannibalization.md): подтверждение конфликтов URL.
- [seo-decisions.md](references/seo-decisions.md): риски и приоритеты.
- [technical-validation.md](references/technical-validation.md): индексирование и HTTP.
- [editing-style.md](references/editing-style.md): SEO и редакторская точность.
- [seo-article-pipeline.md](references/seo-article-pipeline.md): этапность статей,
  работа с существующим `blog`, иллюстрации и прямые команды.
- [persistent-memory.md](references/persistent-memory.md): состояние и долговечная память.
- [bing-webmaster.md](references/bing-webmaster.md): Bing Search и AI Performance.
- [webvisor-bing-integration.md](references/webvisor-bing-integration.md): проект
  интеграции без изменения действующих скриптов на этапе установки.
- [source-quality.md](references/source-quality.md): сопоставимость и модель данных.
- [output-contracts.md](references/output-contracts.md): форматы итогов.
- [project-decisions.md](references/project-decisions.md): исторические решения,
  не заменяющие текущие данные.

## Безусловные ограничения

- Запрещено без отдельного явного разрешения: production-публикация, массовая
  замена контента, удаление страниц, изменение 301/302, canonical, robots,
  sitemap, кроме штатного локального обновления по `AGENTS.md`, noindex, slug и URL; вмешательство в Webvisor, расписания,
  внешние API, токены и действующие Google-таблицы.
- В Bing AI Performance не выдавать citations за переходы, позиции, продажи,
  охват всех LLM или доказательство влияния конкретной SEO-правки.
- Не придумывать KPI и не создавать отдельный дублирующий AI-мониторинг.
  Реальные метрики Bing AI допустимо сохранять как отдельный тип достоверных
  данных в **существующей** системе после согласования схемы.
- Не создавать, не публиковать и не редактировать статьи через `seo-optimizer`.
  Такие задачи выполняет только `blog`. SEO-аудит существующего URL выполняется
  через `seo-optimizer` лишь при отдельной SEO-задаче.
- Учитывать реальные утверждения автора и ограничения контента. Если факт
  проверить нельзя, прямо указать ограничение.

Успешное решение иногда состоит в `не менять, наблюдать`.
