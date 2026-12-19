# Inbox Autopsy: Start here

**English** · [Русский](#russian)

## Try the included demo first

1. Extract the whole ZIP. Do not run files directly inside the ZIP.
2. On Windows, double-click `TRY-DEMO.cmd`. It needs Python 3.10+ and reads only the 568 fictional emails included in this package. It does not sign in, install anything, or read your mailbox.
3. Open an email layer, then follow **Why these messages connect** to the earlier message. The launcher prints the report location.

Manual option (in the extracted folder, from Terminal):

```sh
python scripts/autopsy.py --demo --workdir "demo-report" --open
```

If `python` is unavailable, try `py -3` on Windows or `python3` on macOS and Linux. If Python reports that SQLite FTS5 is unavailable, use a Python build that includes it. You can also [try the online demo](https://dugoiza.github.io/inbox-autopsy/) without installing or signing in.

## Use your own email

First export mail you are authorized to read as an MBOX file. Give an AI agent with file and Python access the `SKILL.md` instructions, the MBOX path and a private output folder. No agent is required for the manual option:

```sh
python scripts/autopsy.py --path "/path/to/mail.mbox" --workdir "/path/to/private/archive" --open
```

Open `inbox-autopsy-report.html` inside the output folder. Use the half-filled circle near the date range to switch between graphite and cream. The report contains message text: keep it private. Automated findings are leads. Open the original messages to verify any connection, amount or deadline.

<a name="russian"></a>

# Археология знаний: с чего начать

## Сначала попробуйте на примере

1. Распакуйте ZIP целиком. Не запускайте файлы прямо из архива.
2. В Windows дважды щёлкните `TRY-DEMO.cmd`. Нужен Python 3.10+. Запуск читает только 568 вымышленных писем из архива: ничего не устанавливает, не входит в аккаунт и не открывает вашу почту.
3. Откройте слой с письмом, затем нажмите **Почему связаны**, чтобы найти более раннее письмо. Путь к отчёту появится в окне запуска.

Ручной запуск из терминала в распакованной папке:

```sh
python scripts/autopsy.py --demo --workdir "demo-report" --open
```

Если команды `python` нет, попробуйте `py -3` в Windows или `python3` в macOS и Linux. Если нет SQLite FTS5, понадобится сборка Python с этой функцией. Есть и [демо в браузере](https://dugoiza.github.io/inbox-autopsy/ru/), без установки и входа.

## Разберите свою почту

Сначала экспортируйте доступные вам письма в MBOX. Дайте ИИ-агенту с доступом к файлам и Python прочитать `SKILL.md`, укажите путь к MBOX и отдельную приватную папку для результата. Если ИИ не нужен, запустите вручную:

```sh
python scripts/autopsy.py --path "/путь/к/почте.mbox" --workdir "/путь/к/приватному/отчёту" --open
```

Откройте `inbox-autopsy-report.html` в папке результата. Кнопка-полукруг рядом с датами переключает графитовую и кремовую темы. В отчёте есть тексты писем: храните его у себя. Автоматические находки подсказывают, что проверить. Связи, суммы и сроки сверяйте по оригиналам.

