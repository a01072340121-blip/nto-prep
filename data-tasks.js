window.NTO_TASKS = [
  {
    id: 't-1-inf-base',
    stage: 1,
    subject: 'inf',
    difficulty: 'Базовый',
    time: '15 мин',
    topic: 'Словари и сортировка',
    title: 'Топ-3 клиентов по выручке',
    statement: '<p>Дан журнал из <code>N</code> покупок в формате <code>Клиент Сумма</code> (<code>1 ≤ N ≤ 10<sup>5</sup></code>). Один клиент может встречаться несколько раз.</p><p>Выведите 3 лучших клиентов по убыванию суммарной выручки. При равенстве суммы раньше идёт клиент с меньшим именем в лексикографическом порядке. Если клиентов меньше трёх, выведите всех.</p>',
    inputFormat: 'Первая строка: целое <code>N</code>. Далее <code>N</code> строк: имя без пробелов и целая сумма.',
    outputFormat: 'До 3 строк в формате <code>Имя Сумма</code>.',
    sampleInput: '6\nivan 300\nanna 500\nivan 200\noleg 500\nboris 150\nboris 50',
    sampleOutput: 'anna 500\nivan 500\noleg 500',
    hint1: 'Соберите суммы в <code>collections.defaultdict(int)</code> за один проход за O(N).',
    hint2: 'Сортируйте пары <code>(name, total)</code> с ключом <code>key=lambda x: (-x[1], x[0])</code>.',
    solutionText: '<p>Суммируем покупки в словаре за линейное время. Отрицание суммы <code>-x[1]</code> в ключе сортировки задаёт убывание суммы, а второй элемент кортежа <code>x[0]</code> — возрастание имени.</p>',
    solutionCode: `import sys
from collections import defaultdict

data = sys.stdin.read().split()
n = int(data[0])
totals = defaultdict(int)
idx = 1
for _ in range(n):
    name = data[idx]
    amount = int(data[idx + 1])
    totals[name] += amount
    idx += 2

top = sorted(totals.items(), key=lambda x: (-x[1], x[0]))[:3]
for name, total in top:
    print(name, total)`
  },
  {
    id: 't-1-inf-mid',
    stage: 1,
    subject: 'inf',
    difficulty: 'Средний',
    time: '25 мин',
    topic: 'Сканирующая прямая',
    title: 'Пиковая нагрузка службы поддержки',
    statement: '<p>Зафиксировано <code>N</code> обращений клиентов (<code>1 ≤ N ≤ 10<sup>5</sup></code>). Для каждого обращения известны минута начала <code>L</code> и минута завершения <code>R</code> (<code>0 ≤ L &lt; R ≤ 10<sup>9</sup></code>).</p><p>Считается, что в момент завершения <code>R</code> оператор уже освободился. Найдите максимальное число одновременно открытых обращений.</p>',
    inputFormat: 'Первая строка: <code>N</code>. Далее <code>N</code> строк с парами целых чисел <code>L R</code>.',
    outputFormat: 'Одно целое число — максимум одновременных обращений.',
    sampleInput: '4\n10 20\n15 25\n20 30\n12 18',
    sampleOutput: '3',
    hint1: 'Превратите каждый интервал в два события: <code>(L, +1)</code> и <code>(R, -1)</code>.',
    hint2: 'Так как закрытие в момент <code>R</code> освобождает оператора раньше нового открытия в <code>R</code>, при равном времени <code>-1</code> должен идти раньше <code>+1</code>.',
    solutionText: '<p>Сортируем <code>2N</code> событий по времени, а при совпадении времени сначала обрабатываем закрытия <code>-1</code>, затем открытия <code>+1</code>. В процессе прохода поддерживаем текущий баланс и обновляем максимум.</p>',
    solutionCode: `import sys

data = sys.stdin.read().split()
n = int(data[0])
events = []
idx = 1
for _ in range(n):
    l = int(data[idx])
    r = int(data[idx + 1])
    events.append((l, 1))
    events.append((r, -1))
    idx += 2

events.sort(key=lambda e: (e[0], e[1]))
cur = 0
best = 0
for _, delta in events:
    cur += delta
    if cur > best:
        best = cur
print(best)`
  },
  {
    id: 't-1-inf-final',
    stage: 1,
    subject: 'inf',
    difficulty: 'Финал НТО',
    time: '35 мин',
    topic: 'Два указателя',
    title: 'Минимальный отрезок до целевой выручки',
    statement: '<p>Известна дневная выручка компании за <code>N</code> дней (<code>1 ≤ N ≤ 2·10<sup>5</sup></code>, все значения <code>a<sub>i</sub> ≥ 0</code>) и плановый порог <code>K</code> (<code>K ≥ 1</code>).</p><p>Найдите минимальную длину непрерывного отрезка дней, суммарная выручка за которые не меньше <code>K</code>. Если такого отрезка не существует, выведите <code>-1</code>.</p>',
    inputFormat: 'Первая строка: <code>N</code> и <code>K</code>. Вторая строка: <code>N</code> целых неотрицательных чисел.',
    outputFormat: 'Одно целое число — минимальная длина отрезка или <code>-1</code>.',
    sampleInput: '6 15\n2 4 5 7 3 8',
    sampleOutput: '3',
    hint1: 'Поскольку все числа неотрицательны, при расширении окна вправо сумма не убывает — работает метод двух указателей.',
    hint2: 'Двигайте правый указатель <code>r</code>; пока сумма окна <code>≥ K</code>, обновляйте ответ и сдвигайте левый указатель <code>l</code>.',
    solutionText: '<p>Классическое скользящее окно за <code>O(N)</code>. Каждый из указателей <code>l</code> и <code>r</code> проходит массив не более одного раза.</p>',
    solutionCode: `import sys

data = sys.stdin.read().split()
n = int(data[0])
k = int(data[1])
arr = list(map(int, data[2:2 + n]))

l = 0
cur_sum = 0
ans = n + 1

for r, val in enumerate(arr):
    cur_sum += val
    while cur_sum >= k and l <= r:
        ans = min(ans, r - l + 1)
        cur_sum -= arr[l]
        l += 1

print(ans if ans <= n else -1)`
  },
  {
    id: 't-1-math-base',
    stage: 1,
    subject: 'math',
    difficulty: 'Базовый',
    time: '10 мин',
    topic: 'Круги Эйлера',
    title: 'Сегментация клиентской базы CRM',
    statement: '<p>В CRM-системе 120 активных клиентов. Известно, что 75 клиентов покупают тариф «А», 60 клиентов покупают тариф «Б», а 20 клиентов не покупают ни один из этих двух тарифов.</p><p>Сколько клиентов покупают одновременно оба тарифа?</p>',
    hint1: 'Сначала найдите, сколько клиентов покупают хотя бы один из двух тарифов: <code>120 − 20</code>.',
    hint2: 'Используйте формулу включений-исключений: <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>.',
    solutionText: '<p>Хотя бы один тариф покупают <code>120 − 20 = 100</code> клиентов.</p><p>Тогда оба тарифа покупают: <code>75 + 60 − 100 = 35</code> клиентов.</p><p><strong>Ответ: 35</strong></p>'
  },
  {
    id: 't-1-math-mid',
    stage: 1,
    subject: 'math',
    difficulty: 'Средний',
    time: '15 мин',
    topic: 'Комбинаторика',
    title: 'Формирование проектной команды',
    statement: '<p>В отделе работают 6 разработчиков и 4 аналитика. Нужно сформировать рабочую группу из 4 человек так, чтобы в ней было <strong>не менее 2 разработчиков</strong> и <strong>не менее 1 аналитика</strong>.</p><p>Сколькими различными способами можно выбрать состав группы?</p>',
    hint1: 'Разбейте допустимые составы по числу разработчиков и аналитиков: возможны только два случая — <code>(2 разр., 2 анал.)</code> и <code>(3 разр., 1 анал.)</code>.',
    hint2: 'Посчитайте <code>C<sub>6</sub><sup>2</sup> · C<sub>4</sub><sup>2</sup> + C<sub>6</sub><sup>3</sup> · C<sub>4</sub><sup>1</sup></code>.',
    solutionText: '<p>Случай 1 (2 разработчика, 2 аналитика): <code>C<sub>6</sub><sup>2</sup> · C<sub>4</sub><sup>2</sup> = 15 × 6 = 90</code>.</p><p>Случай 2 (3 разработчика, 1 аналитик): <code>C<sub>6</sub><sup>3</sup> · C<sub>4</sub><sup>1</sup> = 20 × 4 = 80</code>.</p><p>Всего способов: <code>90 + 80 = 170</code>.</p><p><strong>Ответ: 170</strong></p>'
  },
  {
    id: 't-1-math-final',
    stage: 1,
    subject: 'math',
    difficulty: 'Финал НТО',
    time: '20 мин',
    topic: 'Экстремум функции',
    title: 'Оптимальный рекламный бюджет',
    statement: '<p>При вложении <code>x</code> тыс. руб. в рекламу компания получает чистую прибыль <code>P(x) = 120√x − 4x</code> тыс. руб. Доступный бюджет ограничен условием <code>0 ≤ x ≤ 250</code>.</p><p>Найдите максимальную возможную чистую прибыль в тыс. руб.</p>',
    hint1: 'Сделайте замену <code>t = √x</code> (где <code>0 ≤ t ≤ √250 ≈ 15.81</code>) — получится квадратичная функция от <code>t</code>.',
    hint2: 'Вершина параболы <code>120t − 4t<sup>2</sup></code> достигается при <code>t = 120 / 8 = 15</code>. Проверьте, входит ли <code>x = t<sup>2</sup></code> в допустимый бюджет.',
    solutionText: '<p>После замены <code>t = √x</code> получаем <code>P(t) = −4t<sup>2</sup> + 120t</code>. Максимум параболы достигается при <code>t = 120 / (2·4) = 15</code>.</p><p>При этом бюджет <code>x = 15<sup>2</sup> = 225 ≤ 250</code> укладывается в ограничение.</p><p>Максимальная прибыль: <code>P(225) = 120·15 − 4·225 = 1800 − 900 = 900</code> тыс. руб.</p><p><strong>Ответ: 900</strong></p>'
  },
  {
    id: 't-2-inf-base',
    stage: 2,
    subject: 'inf',
    difficulty: 'Базовый',
    time: '15 мин',
    topic: 'Жадный алгоритм',
    title: 'Максимум заявок за рабочий день',
    statement: '<p>На день поступило <code>N</code> заявок (<code>1 ≤ N ≤ 10<sup>5</sup></code>). Выполнение заявки <code>i</code> занимает <code>t<sub>i</sub></code> минут. Продолжительность рабочего дня менеджера — <code>T</code> минут.</p><p>Найдите максимальное количество заявок, которое менеджер сможет полностью выполнить за один рабочий день.</p>',
    inputFormat: 'Первая строка: <code>N</code> и <code>T</code>. Вторая строка: <code>N</code> целых положительных чисел <code>t<sub>i</sub></code>.',
    outputFormat: 'Одно целое число — максимальное количество заявок.',
    sampleInput: '6 10\n5 2 8 3 1 4',
    sampleOutput: '4',
    hint1: 'Чтобы набрать как можно больше заявок, выгоднее сначала брать самые короткие.',
    hint2: 'Отсортируйте массив длительностей по возрастанию и набирайте элементы, пока сумма не превышает <code>T</code>.',
    solutionText: '<p>Сортируем длительности по возрастанию и жадно суммируем. За счёт выбора минимальной длительности на каждом шаге мы оставляем максимум времени под оставшиеся заявки.</p>',
    solutionCode: `import sys

data = sys.stdin.read().split()
n = int(data[0])
t_limit = int(data[1])
times = sorted(map(int, data[2:2 + n]))

spent = 0
count = 0
for t in times:
    if spent + t <= t_limit:
        spent += t
        count += 1
    else:
        break
print(count)`
  },
  {
    id: 't-2-inf-mid',
    stage: 2,
    subject: 'inf',
    difficulty: 'Средний',
    time: '30 мин',
    topic: 'Бинпоиск по ответу',
    title: 'Минимальное время обработки на кластере',
    statement: '<p>Есть <code>M</code> серверов (<code>1 ≤ M ≤ 10<sup>5</sup></code>); сервер с номером <code>i</code> тратит на обработку одной задачи <code>a<sub>i</sub></code> секунд. Всего нужно выполнить <code>K</code> одинаковых задач (<code>1 ≤ K ≤ 10<sup>9</sup></code>). Серверы работают параллельно.</p><p>Найдите минимальное время в секундах, за которое все <code>K</code> задач будут гарантированно выполнены.</p>',
    inputFormat: 'Первая строка: <code>M</code> и <code>K</code>. Вторая строка: <code>M</code> целых чисел <code>a<sub>i</sub></code>.',
    outputFormat: 'Одно целое число — минимальное время в секундах.',
    sampleInput: '3 10\n2 3 5',
    sampleOutput: '10',
    hint1: 'Если за время <code>T</code> серверы успевают сделать <code>≥ K</code> задач, то и за любое большее время они успеют — ответ монотоннен.',
    hint2: 'За время <code>mid</code> серверы выполнят <code>sum(mid // a for a in a_list)</code> задач. Ищите минимальное <code>mid</code> бинарным поиском.',
    solutionText: '<p>Фиксируем верхнюю границу <code>hi = min(a) * K</code> (самый быстрый сервер в одиночку сделает всё за это время) и запускаем бинарный поиск по <code>[0, hi]</code> за <code>O(M · log(min(a)·K))</code>.</p>',
    solutionCode: `import sys

data = sys.stdin.read().split()
m = int(data[0])
k = int(data[1])
speeds = list(map(int, data[2:2 + m]))

lo, hi = 0, min(speeds) * k
while lo < hi:
    mid = (lo + hi) // 2
    done = sum(mid // a for a in speeds)
    if done >= k:
        hi = mid
    else:
        lo = mid + 1
print(lo)`
  },
  {
    id: 't-2-inf-final',
    stage: 2,
    subject: 'inf',
    difficulty: 'Финал НТО',
    time: '40 мин',
    topic: 'Алгоритм Дейкстры',
    title: 'Маршрут через перевалочный склад',
    statement: '<p>Логистическая сеть состоит из <code>N</code> складов и <code>M</code> двусторонних дорог с заданной стоимостью проезда <code>w</code> (<code>1 ≤ N ≤ 5·10<sup>4</sup></code>, <code>M ≤ 10<sup>5</sup></code>). Часть дорог помечена флагом <code>0</code> (закрыта) или <code>1</code> (открыта).</p><p>Найдите минимальную стоимость доставки груза со склада <code>1</code> на склад <code>N</code> по открытым дорогам с обязательным заездом на перевалочный пункт <code>P</code>. Если маршрут невозможен, выведите <code>-1</code>.</p>',
    inputFormat: 'Первая строка: <code>N M P</code>. Далее <code>M</code> строк: <code>u v w open</code> (<code>open ∈ {0, 1}</code>).',
    outputFormat: 'Минимальная суммарная стоимость или <code>-1</code>.',
    sampleInput: '5 6 3\n1 2 4 1\n2 3 3 1\n1 4 2 1\n4 5 2 1\n3 5 5 1\n2 5 1 0',
    sampleOutput: '12',
    hint1: 'Оптимальный путь <code>1 → ... → P → ... → N</code> распадается на два независимых кратчайших пути: от <code>1</code> до <code>P</code> и от <code>P</code> до <code>N</code>.',
    hint2: 'Поскольку дороги двусторонние, достаточно <strong>одного</strong> запуска алгоритма Дейкстры из вершины <code>P</code>: он сразу даст <code>dist[1]</code> и <code>dist[N]</code>!',
    solutionText: '<p>Отфильтровываем закрытые дороги (<code>open == 0</code>) при построении списка смежности. Так как граф неориентированный, кратчайший путь <code>1 → P</code> равен <code>P → 1</code>. Запускаем Дейкстру от <code>P</code> один раз и складываем <code>dist[1] + dist[N]</code>.</p>',
    solutionCode: `import sys
import heapq

data = sys.stdin.read().split()
n, m, p = int(data[0]), int(data[1]), int(data[2])
adj = [[] for _ in range(n + 1)]
idx = 3
for _ in range(m):
    u, v, w, is_open = int(data[idx]), int(data[idx+1]), int(data[idx+2]), int(data[idx+3])
    idx += 4
    if is_open == 1:
        adj[u].append((v, w))
        adj[v].append((u, w))

INF = 10**18
dist = [INF] * (n + 1)
dist[p] = 0
pq = [(0, p)]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        continue
    for v, w in adj[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))

if dist[1] >= INF or dist[n] >= INF:
    print(-1)
else:
    print(dist[1] + dist[n])`
  },
  {
    id: 't-2-math-base',
    stage: 2,
    subject: 'math',
    difficulty: 'Базовый',
    time: '10 мин',
    topic: 'Формула Байеса',
    title: 'Диагностика сбоя на серверах',
    statement: '<p>Кластер состоит из двух узлов. Узел А обрабатывает <code>60%</code> всех заявок и даёт сбой в <code>2%</code> случаев. Узел Б обрабатывает <code>40%</code> заявок и даёт сбой в <code>5%</code> случаев.</p><p>Случайно выбранная заявка завершилась сбоем. Найдите вероятность того, что она обрабатывалась на узле Б. Ответ дайте в процентах (округлив до сотых, если нужно).</p>',
    hint1: 'Найдите полную вероятность сбоя: <code>P(Сбой) = 0.6 · 0.02 + 0.4 · 0.05</code>.',
    hint2: 'По формуле Байеса разделите вклад узла Б <code>(0.4 · 0.05)</code> на полную вероятность сбоя.',
    solutionText: '<p><code>P(Сбой) = 0.6·0.02 + 0.4·0.05 = 0.012 + 0.020 = 0.032</code>.</p><p><code>P(Б | Сбой) = 0.020 / 0.032 = 5 / 8 = 0.625</code>, или <strong>62.5%</strong>.</p><p><strong>Ответ: 0.625 (62.5%)</strong></p>'
  },
  {
    id: 't-2-math-mid',
    stage: 2,
    subject: 'math',
    difficulty: 'Средний',
    time: '20 мин',
    topic: 'Линейная оптимизация',
    title: 'Оптимальный план выпуска изделий',
    statement: '<p>Цех выпускает изделия типов X и Y. Прибыль с одного изделия X равна 300 руб., изделия Y — 500 руб. На обработку доступны 40 часов станка №1 и 30 часов станка №2.</p><p>Одно изделие X требует 2 часа на станке №1 и 1 час на станке №2. Одно изделие Y требует 1 час на станке №1 и 2 часа на станке №2. Найдите максимальную прибыль в рублях.</p>',
    hint1: 'Запишите систему ограничений: <code>2x + y ≤ 40</code>, <code>x + 2y ≤ 30</code>, <code>x ≥ 0, y ≥ 0</code>.',
    hint2: 'Проверьте угловые точки области допустимых решений, включая точку пересечения прямых <code>2x + y = 40</code> и <code>x + 2y = 30</code>.',
    solutionText: '<p>Угловые точки области: <code>(0, 0) → 0</code>; <code>(20, 0) → 6000</code>; <code>(0, 15) → 7500</code>.</p><p>Пересечение <code>2x + y = 40</code> и <code>x + 2y = 30</code>: из первого <code>y = 40 − 2x</code>, подставляем во второе: <code>x + 80 − 4x = 30 ⇒ 3x = 50</code> (нецелое: <code>x = 16.67</code>, но даже если изделия делимые, проверим целые рядом: <code>(16, 7) → 4800+3500 = 8300</code>, <code>(17, 6) → 5100+3000 = 8100</code>, а в непрерывной точке <code>(50/3, 20/3)</code> прибыль <code>300·50/3 + 500·20/3 = 5000 + 3333.33 = 8333.33</code>). Для целочисленного выпуска максимум достигается в точке <code>(16, 7)</code>: <code>2·16+7 = 39 ≤ 40</code>, <code>16+2·7 = 30 ≤ 30</code>, прибыль = <strong>8300 руб.</strong></p><p><strong>Ответ: 8300 (в целых изделиях; 8333.33 в непрерывной модели)</strong></p>'
  },
  {
    id: 't-2-math-final',
    stage: 2,
    subject: 'math',
    difficulty: 'Финал НТО',
    time: '25 мин',
    topic: 'Критический путь (CPM)',
    title: 'Срок проекта и резерв времени',
    statement: '<p>Проект состоит из 6 этапов. Зависимости и длительности (в днях): A (4 дн., без предшественников), B (6 дн., после A), C (3 дн., после A), D (5 дн., после B), E (4 дн., после C), F (2 дн., после D и E).</p><p>Найдите минимальный срок завершения всего проекта (длину критического пути) и максимальную задержку этапа C в днях, которая не сорвёт общий срок.</p>',
    hint1: 'Рассчитайте раннее окончание каждого этапа прямым проходом от A к F: <code>EF = max(EF предшественников) + длительность</code>.',
    hint2: 'Ветка через B и D определяет время старта F; сравните длину ветки <code>C → E</code> с длиной <code>B → D</code>.',
    solutionText: '<p>После этапа A (4 дн.) идут две параллельные ветки до этапа F:</p><p>• Верхняя: <code>B (6) + D (5) = 11</code> дней.</p><p>• Нижняя: <code>C (3) + E (4) = 7</code> дней.</p><p>Критический путь <code>A → B → D → F</code> имеет длину <code>4 + 6 + 5 + 2 = 17</code> дней. Ветка <code>C → E</code> короче верхней на <code>11 − 7 = 4</code> дня, поэтому этап C можно задержать на 4 дня без срыва дедлайна.</p><p><strong>Ответ: срок 17 дней, резерв этапа C — 4 дня</strong></p>'
  },
  {
    id: 't-3-inf-base',
    stage: 3,
    subject: 'inf',
    difficulty: 'Базовый',
    time: '20 мин',
    topic: 'Рюкзак 0/1 (ДП)',
    title: 'Распределение бюджета по каналам',
    statement: '<p>У компании есть бюджет <code>B</code> тыс. руб. (<code>1 ≤ B ≤ 10<sup>4</sup></code>) и <code>N</code> рекламных каналов (<code>1 ≤ N ≤ 200</code>). Для каждого канала известны стоимость <code>c<sub>i</sub></code> и ожидаемая прибыль <code>p<sub>i</sub></code>. Каждый канал можно купить не более одного раза.</p><p>Найдите максимальную суммарную ожидаемую прибыль.</p>',
    inputFormat: 'Первая строка: <code>N B</code>. Далее <code>N</code> строк: <code>c<sub>i</sub> p<sub>i</sub></code>.',
    outputFormat: 'Одно целое число — максимальная прибыль.',
    sampleInput: '4 10\n4 6\n5 8\n3 4\n6 9',
    sampleOutput: '15',
    hint1: 'Создайте массив <code>dp[0..B]</code>, где <code>dp[w]</code> — максимальная прибыль при бюджете не более <code>w</code>.',
    hint2: 'Чтобы не брать один и тот же канал дважды, перебирайте бюджет <code>w</code> в обратном порядке: от <code>B</code> вниз до <code>c<sub>i</sub></code>.',
    solutionText: '<p>Одномерное динамическое программирование 0/1-рюкзак за <code>O(N·B)</code> по времени и <code>O(B)</code> по памяти. В примере берём каналы (4, 6) и (6, 9) на сумму 10 и прибыль 15.</p>',
    solutionCode: `import sys

data = sys.stdin.read().split()
n = int(data[0])
budget = int(data[1])
dp = [0] * (budget + 1)

idx = 2
for _ in range(n):
    cost = int(data[idx])
    profit = int(data[idx + 1])
    idx += 2
    for w in range(budget, cost - 1, -1):
        cand = dp[w - cost] + profit
        if cand > dp[w]:
            dp[w] = cand

print(dp[budget])`
  },
  {
    id: 't-3-inf-mid',
    stage: 3,
    subject: 'inf',
    difficulty: 'Средний',
    time: '30 мин',
    topic: 'Симуляция на heapq',
    title: 'Время ожидания в колл-центре',
    statement: '<p>В колл-центре работают <code>K</code> операторов (<code>1 ≤ K ≤ 10<sup>4</sup></code>). Поступают <code>N</code> звонков (<code>1 ≤ N ≤ 10<sup>5</sup></code>), отсортированных по неубыванию минуты прихода <code>t<sub>i</sub></code>; длительность разговора — <code>d<sub>i</sub></code>. Звонок обслуживает первый освободившийся оператор (если все заняты, клиент ждёт).</p><p>Найдите максимальное время ожидания среди всех клиентов.</p>',
    inputFormat: 'Первая строка: <code>N K</code>. Далее <code>N</code> строк с парами <code>t<sub>i</sub> d<sub>i</sub></code>.',
    outputFormat: 'Одно целое число — максимальное время ожидания в минутах.',
    sampleInput: '5 2\n0 5\n1 4\n2 3\n3 2\n4 4',
    sampleOutput: '3',
    hint1: 'Храните в min-куче <code>heapq</code> моменты времени, когда каждый из <code>K</code> операторов станет свободен (изначально <code>[0] * K</code>).',
    hint2: 'Для очередного звонка вытащите <code>free_time = heapq.heappop(heap)</code>. Старт обслуживания: <code>start = max(t, free_time)</code>, ожидание: <code>start - t</code>, обратно положите <code>start + d</code>.',
    solutionText: '<p>Min-куча из <code>K</code> элементов всегда даёт самого раннего свободного оператора за <code>O(log K)</code>. Общая сложность <code>O(N log K)</code>.</p>',
    solutionCode: `import sys
import heapq

data = sys.stdin.read().split()
n = int(data[0])
k = int(data[1])
heap = [0] * k
heapq.heapify(heap)

max_wait = 0
idx = 2
for _ in range(n):
    t = int(data[idx])
    d = int(data[idx + 1])
    idx += 2
    free_at = heapq.heappop(heap)
    start = t if t > free_at else free_at
    wait = start - t
    if wait > max_wait:
        max_wait = wait
    heapq.heappush(heap, start + d)

print(max_wait)`
  },
  {
    id: 't-3-inf-final',
    stage: 3,
    subject: 'inf',
    difficulty: 'Финал НТО',
    time: '40 мин',
    topic: 'Жадный выбор + heapq',
    title: 'Отбор заказов с жёсткими дедлайнами',
    statement: '<p>Есть <code>N</code> заказов (<code>1 ≤ N ≤ 10<sup>5</sup></code>). Заказ <code>i</code> занимает <code>t<sub>i</sub></code> часов и должен быть завершён не позже момента <code>d<sub>i</sub></code> (с момента старта 0). Вы можете выполнять не более одного заказа одновременно и свободно выбирать подмножество заказов.</p><p>Найдите максимальное количество заказов, которое удастся выполнить в срок.</p>',
    inputFormat: 'Первая строка: <code>N</code>. Далее <code>N</code> строк с парами <code>t<sub>i</sub> d<sub>i</sub></code>.',
    outputFormat: 'Одно целое число — максимум выполненных заказов.',
    sampleInput: '4\n4 7\n2 4\n3 6\n1 5',
    sampleOutput: '3',
    hint1: 'Отсортируйте заказы по возрастанию дедлайна <code>d<sub>i</sub></code>.',
    hint2: 'Идите по отсортированному списку, добавляя длительность заказа в max-кучу (храня <code>-t<sub>i</sub></code> в <code>heapq</code>). Если суммарное время превысило текущий дедлайн <code>d<sub>i</sub></code>, выбросите самый длинный заказ из кучи.',
    solutionText: '<p>Классическая схема Мура–Ходжсона с max-кучей: сортировка по дедлайнам гарантирует, что текущий набор заказов можно выполнить без нарушения их сроков, а замена самого долгого заказа при переполнении освобождает максимум времени за <code>O(N log N)</code>.</p>',
    solutionCode: `import sys
import heapq

data = sys.stdin.read().split()
n = int(data[0])
jobs = []
idx = 1
for _ in range(n):
    t = int(data[idx])
    d = int(data[idx + 1])
    jobs.append((d, t))
    idx += 2

jobs.sort()
total_time = 0
max_heap = []
for d, t in jobs:
    total_time += t
    heapq.heappush(max_heap, -t)
    if total_time > d:
        longest = -heapq.heappop(max_heap)
        total_time -= longest

print(len(max_heap))`
  },
  {
    id: 't-3-math-base',
    stage: 3,
    subject: 'math',
    difficulty: 'Базовый',
    time: '12 мин',
    topic: 'Схема Бернулли',
    title: 'Конверсия серии холодных звонков',
    statement: '<p>Вероятность того, что клиент оформит покупку после звонка, равна <code>0.2</code>. Менеджер совершает <code>5</code> независимых звонков.</p><p>Найдите вероятность того, что будет совершено <strong>хотя бы 2</strong> продажи. Ответ запишите в виде десятичной дроби (округление не требуется).</p>',
    hint1: 'Проще посчитать противоположное событие: <code>0</code> или <code>1</code> продажа, и вычесть из 1.',
    hint2: '<code>P(0) = 0.8<sup>5</sup></code>, <code>P(1) = C<sub>5</sub><sup>1</sup> · 0.2 · 0.8<sup>4</sup></code>.',
    solutionText: '<p><code>P(0) = 0.8<sup>5</sup> = 0.32768</code>.</p><p><code>P(1) = 5 · 0.2 · 0.8<sup>4</sup> = 1 · 0.4096 = 0.4096</code>.</p><p>Искомая вероятность: <code>1 − (0.32768 + 0.4096) = 1 − 0.73728 = 0.26272</code>.</p><p><strong>Ответ: 0.26272</strong></p>'
  },
  {
    id: 't-3-math-mid',
    stage: 3,
    subject: 'math',
    difficulty: 'Средний',
    time: '15 мин',
    topic: 'Матожидание и порог риска',
    title: 'Ожидаемое число звонков и бюджет контакта',
    statement: '<p>Вероятность успешного закрытия сделки на одном звонке равна <code>p = 0.25</code> (звонки независимы). Стоимость одного звонка — <code>400</code> руб., прибыль от закрытой сделки — <code>2000</code> руб.</p><p>Найдите математическое ожидание числа звонков до первой успешной сделки (включая успешный) и ожидаемую чистую прибыль при стратегии «звонить до первого успеха».</p>',
    hint1: 'Для геометрического распределения матожидание числа испытаний до первого успеха равно <code>1 / p</code>.',
    hint2: 'Ожидаемые затраты на звонки равны <code>E[N] × 400</code>.',
    solutionText: '<p>Матожидание числа звонков до первого успеха: <code>E[N] = 1 / 0.25 = 4</code> звонка.</p><p>Ожидаемые расходы: <code>4 × 400 = 1600</code> руб. Прибыль от сделки: <code>2000</code> руб. Ожидаемая чистая прибыль: <code>2000 − 1600 = 400</code> руб.</p><p><strong>Ответ: 4 звонка, чистая прибыль 400 руб.</strong></p>'
  },
  {
    id: 't-3-math-final',
    stage: 3,
    subject: 'math',
    difficulty: 'Финал НТО',
    time: '25 мин',
    topic: 'Комбинированный кейс',
    title: 'Страхование груза на маршруте с пересадками',
    statement: '<p>Груз стоимостью <code>100 000</code> руб. проходит последовательно 3 независимых участка доставки с вероятностями безаварийного прохождения <code>0.95</code>, <code>0.90</code> и <code>0.96</code>. При повреждении на любом участке груз теряет <code>100%</code> стоимости (дальше не едет).</p><p>Перевозчик предлагает страховку за <code>19 000</code> руб., полностью покрывающую стоимость груза при аварии. На сколько рублей математическое ожидание потерь без страховки отличается от цены страховки?</p>',
    hint1: 'Вероятность доехать без единой аварии равна произведению вероятностей по всем 3 участкам.',
    hint2: 'Вероятность потери груза: <code>1 − P(успех)</code>; ожидаемые потери без страховки: <code>100000 × P(потеря)</code>.',
    solutionText: '<p>Вероятность доехать целостно: <code>0.95 × 0.90 × 0.96 = 0.8208</code>.</p><p>Вероятность аварии: <code>1 − 0.8208 = 0.1792</code>.</p><p>Ожидаемые потери без страховки: <code>100 000 × 0.1792 = 17 920</code> руб. Это на <code>19 000 − 17 920 = 1 080</code> руб. дешевле покупки страховки.</p><p><strong>Ответ: 17 920 руб. (на 1 080 руб. выгоднее без страховки)</strong></p>'
  }
];
