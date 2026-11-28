# Пересобирает modules.js из modules.json.
# Зачем: если открыть index.html двойным кликом (адрес начинается с file://), браузер не даёт
# странице прочитать modules.json. Тогда сайт берёт модули из modules.js — это копия того же
# файла в виде скрипта. После правки modules.json запусти этот файл (или обновить-модули.bat),
# иначе при открытии двойным кликом будут старые модули. Через сервер (http://localhost)
# сайт всегда читает свежий modules.json.
import json
import os

here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'modules.json')
dst = os.path.join(here, 'modules.js')

with open(src, encoding='utf-8') as f:
    data = json.load(f)   # заодно проверяем, что JSON без ошибок

with open(dst, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Создано автоматически из modules.json (update-modules-js.py). Не редактируйте вручную.\n')
    f.write('// Нужен, чтобы сайт работал при открытии index.html двойным кликом.\n')
    f.write('window.MODULES_DATA = ')
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    f.write(';\n')

print('modules.js обновлён:', len(data), 'модулей')
