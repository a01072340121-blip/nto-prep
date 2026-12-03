window.NTO_CHEATSHEET = [
  {
    id: 'cs-py-io',
    subject: 'inf',
    tag: 'База',
    complexity: 'O(N)',
    title: 'Быстрый ввод и разбор потока',
    when: 'Когда в тесте до 10⁵–10⁶ чисел: обычный input() тормозит.',
    code: `import sys
data = sys.stdin.read().split()
n = int(data[0])
arr = list(map(int, data[1:1 + n]))`
  },
  {
    id: 'cs-py-counter',
    subject: 'inf',
    tag: 'Словари',
    complexity: 'O(N)',
    title: 'Частоты и группировка (Counter / defaultdict)',
    when: 'Подсчёт повторений, суммирование по клиентам или категориям.',
    code: `from collections import Counter, defaultdict

freq = Counter(arr)
sums = defaultdict(int)
for name, val in pairs:
    sums[name] += val`
  },
  {
    id: 'cs-py-sort',
    subject: 'inf',
    tag: 'Сортировка',
    complexity: 'O(N log N)',
    title: 'Сортировка по нескольким ключам',
    when: 'Рейтинги, выбор топ-K, события сканирующей прямой.',
    code: `# Сначала по сумме (убыв.), затем по имени (возр.)
items.sort(key=lambda x: (-x[1], x[0]))

# События на прямой: при равном времени -1 раньше +1
events.sort(key=lambda e: (e[0], e[1]))`
  },
  {
    id: 'cs-py-twoptr',
    subject: 'inf',
    tag: 'Массивы',
    complexity: 'O(N)',
    title: 'Префиксные суммы и два указателя',
    when: 'Запросы суммы на отрезке [L..R] или поиск минимального окна ≥ K.',
    code: `pref = [0] * (len(arr) + 1)
for i, x in enumerate(arr):
    pref[i + 1] = pref[i] + x
# Сумма на [l..r] включительно: pref[r + 1] - pref[l]

l = cur = 0
ans = len(arr) + 1
for r, x in enumerate(arr):
    cur += x
    while cur >= target:
        ans = min(ans, r - l + 1)
        cur -= arr[l]
        l += 1`
  },
  {
    id: 'cs-py-binsearch',
    subject: 'inf',
    tag: 'Поиск',
    complexity: 'O(N log M)',
    title: 'Бинарный поиск по ответу',
    when: '«Найдите минимальное время / максимальный размер», если ответ монотонен.',
    code: `lo, hi = 0, 10**14
while lo < hi:
    mid = (lo + hi) // 2
    if can_do(mid):
        hi = mid
    else:
        lo = mid + 1
print(lo)`
  },
  {
    id: 'cs-py-bfs',
    subject: 'inf',
    tag: 'Графы',
    complexity: 'O(V + E)',
    title: 'Обход в ширину (BFS) на deque',
    when: 'Кратчайшее число шагов в невзвешенном графе или сетке.',
    code: `from collections import deque

dist = [-1] * (n + 1)
dist[start] = 0
q = deque([start])
while q:
    u = q.popleft()
    for v in adj[u]:
        if dist[v] == -1:
            dist[v] = dist[u] + 1
            q.append(v)`
  },
  {
    id: 'cs-py-dijkstra',
    subject: 'inf',
    tag: 'Графы',
    complexity: 'O(E log V)',
    title: 'Алгоритм Дейкстры (неотрицательные веса)',
    when: 'Минимальная стоимость / время пути в дорожной или сетевой схеме.',
    code: `import heapq
INF = 10**18
dist = [INF] * (n + 1)
dist[start] = 0
pq = [(0, start)]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]:
        continue
    for v, w in adj[u]:
        if d + w < dist[v]:
            dist[v] = d + w
            heapq.heappush(pq, (dist[v], v))`
  },
  {
    id: 'cs-py-topo',
    subject: 'inf',
    tag: 'Графы',
    complexity: 'O(V + E)',
    title: 'Топологическая сортировка (алгоритм Кана)',
    when: 'Проверка цикла и порядок выполнения зависимых этапов проекта.',
    code: `from collections import deque

q = deque(u for u in range(1, n + 1) if indeg[u] == 0)
order = []
while q:
    u = q.popleft()
    order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            q.append(v)
# Цикл есть, если len(order) < n`
  },
  {
    id: 'cs-py-dp',
    subject: 'inf',
    tag: 'ДП',
    complexity: 'O(N · B)',
    title: 'Рюкзак 0/1 (ограниченный бюджет)',
    when: 'Каждый проект/канал можно взять 1 раз, нужно максимизировать выгоду.',
    code: `dp = [0] * (budget + 1)
for cost, profit in items:
    for w in range(budget, cost - 1, -1):
        dp[w] = max(dp[w], dp[w - cost] + profit)
print(dp[budget])`
  },
  {
    id: 'cs-py-heap',
    subject: 'inf',
    tag: 'Симуляция',
    complexity: 'O(N log K)',
    title: 'Очередь с приоритетами (кассы / операторы)',
    when: 'Моделирование занятых исполнителей или отбор заказов с дедлайнами.',
    code: `import heapq

free_at = [0] * k
heapq.heapify(free_at)
for arrival, duration in calls:
    t = heapq.heappop(free_at)
    start = max(arrival, t)
    heapq.heappush(free_at, start + duration)`
  },
  {
    id: 'cs-math-sets',
    subject: 'math',
    tag: 'Множества',
    complexity: 'База',
    title: 'Формула включений-исключений',
    when: 'Подсчёт размера объединения групп клиентов или пользователей.',
    formulas: [
      {
        label: 'Для двух множеств',
        expr: '|<span class="mvar">A</span> ∪ <span class="mvar">B</span>| = |<span class="mvar">A</span>| + |<span class="mvar">B</span>| − |<span class="mvar">A</span> ∩ <span class="mvar">B</span>|'
      },
      {
        label: 'Для трёх множеств',
        expr: '|<span class="mvar">A</span> ∪ <span class="mvar">B</span> ∪ <span class="mvar">C</span>| = |<span class="mvar">A</span>| + |<span class="mvar">B</span>| + |<span class="mvar">C</span>| − |<span class="mvar">A</span>∩<span class="mvar">B</span>| − |<span class="mvar">A</span>∩<span class="mvar">C</span>| − |<span class="mvar">B</span>∩<span class="mvar">C</span>| + |<span class="mvar">A</span>∩<span class="mvar">B</span>∩<span class="mvar">C</span>|'
      }
    ],
    tip: 'Если есть группа «ни один из тарифов», сначала вычтите её из общего числа клиентов: Всего − Ни одного = |A ∪ B|.'
  },
  {
    id: 'cs-math-comb',
    subject: 'math',
    tag: 'Комбинаторика',
    complexity: 'База',
    title: 'Перестановки, размещения и сочетания',
    when: 'Выбор команды, паролей, маршрутов и расписаний.',
    formulas: [
      {
        label: 'Размещения (порядок важен)',
        expr: '<span class="mcomb"><span class="mvar">A</span><span class="mscripts"><span><span class="mvar">k</span></span><span><span class="mvar">n</span></span></span></span> = <span class="mfrac"><span class="mnum"><span class="mvar">n</span>!</span><span class="mden">(<span class="mvar">n</span> − <span class="mvar">k</span>)!</span></span>'
      },
      {
        label: 'Сочетания (порядок не важен)',
        expr: '<span class="mcomb"><span class="mvar">C</span><span class="mscripts"><span><span class="mvar">k</span></span><span><span class="mvar">n</span></span></span></span> = <span class="mfrac"><span class="mnum"><span class="mvar">n</span>!</span><span class="mden"><span class="mvar">k</span>! · (<span class="mvar">n</span> − <span class="mvar">k</span>)!</span></span>'
      }
    ],
    tip: 'Условие «хотя бы один» обычно проще считать через отрицание: Всего вариантов − Варианты без единого нужного элемента.'
  },
  {
    id: 'cs-math-bayes',
    subject: 'math',
    tag: 'Вероятность',
    complexity: 'Ядро НТО',
    title: 'Полная вероятность и формула Байеса',
    when: 'Известен итог (сбой/брак/покупка), нужно найти вероятность причины.',
    formulas: [
      {
        label: 'Формула полной вероятности',
        expr: 'P(<span class="mvar">A</span>) = <span class="msum"><span class="msym">∑</span><span class="mlim"><span class="mvar">i</span></span></span> P(<span class="mvar">H</span><sub><span class="mvar">i</span></sub>) · P(<span class="mvar">A</span> | <span class="mvar">H</span><sub><span class="mvar">i</span></sub>)'
      },
      {
        label: 'Формула Байеса (апостериорная вероятность)',
        expr: 'P(<span class="mvar">H</span><sub><span class="mvar">k</span></sub> | <span class="mvar">A</span>) = <span class="mfrac"><span class="mnum">P(<span class="mvar">H</span><sub><span class="mvar">k</span></sub>) · P(<span class="mvar">A</span> | <span class="mvar">H</span><sub><span class="mvar">k</span></sub>)</span><span class="mden">P(<span class="mvar">A</span>)</span></span>'
      }
    ],
    tip: 'Рисуйте дерево событий: сумма вероятностей на ветках из одного узла всегда равна 1.00.'
  },
  {
    id: 'cs-math-bernoulli',
    subject: 'math',
    tag: 'Вероятность',
    complexity: 'Ядро НТО',
    title: 'Схема Бернулли и геометрическое распределение',
    when: 'Серия из n независимых попыток с вероятностью успеха p.',
    formulas: [
      {
        label: 'Ровно k успехов из n испытаний',
        expr: 'P(<span class="mvar">X</span> = <span class="mvar">k</span>) = <span class="mcomb"><span class="mvar">C</span><span class="mscripts"><span><span class="mvar">k</span></span><span><span class="mvar">n</span></span></span></span> · <span class="mvar">p</span><sup><span class="mvar">k</span></sup> · (1 − <span class="mvar">p</span>)<sup><span class="mvar">n</span>−<span class="mvar">k</span></sup>'
      },
      {
        label: 'Хотя бы 1 успех · и среднее число попыток до 1-го успеха',
        expr: 'P(<span class="mvar">X</span> ≥ 1) = 1 − (1 − <span class="mvar">p</span>)<sup><span class="mvar">n</span></sup> &nbsp;·&nbsp; E[<span class="mvar">N</span>] = <span class="mfrac"><span class="mnum">1</span><span class="mden"><span class="mvar">p</span></span></span>'
      }
    ],
    tip: 'Если спрашивают «хотя бы 2 успеха» — посчитайте P(0) и P(1), затем вычтите их сумму из 1.'
  },
  {
    id: 'cs-math-ev',
    subject: 'math',
    tag: 'Риски',
    complexity: 'Ядро НТО',
    title: 'Математическое ожидание прибыли и потерь',
    when: 'Сравнение стратегий со страховкой, штрафами и ожидаемой выручкой.',
    formulas: [
      {
        label: 'Определение матожидания',
        expr: 'E[<span class="mvar">X</span>] = <span class="msum"><span class="msym">∑</span><span class="mlim"><span class="mvar">i</span></span></span> <span class="mvar">x</span><sub><span class="mvar">i</span></sub> · <span class="mvar">p</span><sub><span class="mvar">i</span></sub>'
      },
      {
        label: 'Линейность (работает даже для зависимых величин)',
        expr: 'E[<span class="mvar">aX</span> + <span class="mvar">bY</span>] = <span class="mvar">a</span> · E[<span class="mvar">X</span>] + <span class="mvar">b</span> · E[<span class="mvar">Y</span>]'
      }
    ],
    tip: 'Для оценки страховки сравните ожидаемые потери E[убыток] = Сумма × P(авария) с фиксированной ценой полиса.'
  },
  {
    id: 'cs-math-ext',
    subject: 'math',
    tag: 'Оптимизация',
    complexity: 'База',
    title: 'Экстремум функции и бизнес-оптимум',
    when: 'Поиск цены, бюджета рекламы или объёма партии для max прибыли.',
    formulas: [
      {
        label: 'Вершина параболы ax² + bx + c (при a < 0 — максимум)',
        expr: '<span class="mvar">x</span><sub>0</sub> = <span class="mfrac"><span class="mnum">−<span class="mvar">b</span></span><span class="mden">2<span class="mvar">a</span></span></span>'
      },
      {
        label: 'Если в формуле есть корень из x — делаем замену',
        expr: '<span class="mvar">t</span> = <span class="msqrt"><span class="mrad-sign">√</span><span class="mrad-body"><span class="mvar">x</span></span></span> &nbsp;⇒&nbsp; <span class="mvar">x</span> = <span class="mvar">t</span><sup>2</sup>, &nbsp; f′(<span class="mvar">x</span>) = 0'
      }
    ],
    tip: 'После нахождения точки оптимума обязательно проверьте, попадает ли она в границы бюджета [L, R].'
  },
  {
    id: 'cs-math-cpm',
    subject: 'math',
    tag: 'Графы',
    complexity: 'Финал',
    title: 'Критический путь проекта (CPM)',
    when: 'Граф зависимостей этапов: найти срок проекта и запас времени.',
    formulas: [
      {
        label: 'Раннее окончание этапа (прямой проход от старта)',
        expr: 'EF(<span class="mvar">u</span>) = max<sub><span class="mvar">p</span>→<span class="mvar">u</span></sub> EF(<span class="mvar">p</span>) + dur(<span class="mvar">u</span>)'
      },
      {
        label: 'Срок проекта и резерв задержки ветки',
        expr: '<span class="mvar">T</span><sub>min</sub> = max EF &nbsp;·&nbsp; Резерв = <span class="mvar">T</span><sub>крит</sub> − <span class="mvar">T</span><sub>ветки</sub>'
      }
    ],
    tip: 'Критический путь — самая длинная цепочка от начала до конца; на ней резерв времени у всех этапов равен 0.'
  },
  {
    id: 'cs-math-lp',
    subject: 'math',
    tag: 'Оптимизация',
    complexity: 'Финал',
    title: 'Линейная оптимизация с ограничениями',
    when: '2 продукта, лимиты по ресурсам/часам, нужно максимизировать прибыль.',
    formulas: [
      {
        label: 'Общий вид задачи (2 продукта x, y ≥ 0)',
        expr: '<span class="mvar">P</span> = <span class="mvar">p</span><sub>1</sub><span class="mvar">x</span> + <span class="mvar">p</span><sub>2</sub><span class="mvar">y</span> → max &nbsp;при&nbsp; <span class="mvar">a</span><sub><span class="mvar">i</span></sub><span class="mvar">x</span> + <span class="mvar">b</span><sub><span class="mvar">i</span></sub><span class="mvar">y</span> ≤ <span class="mvar">C</span><sub><span class="mvar">i</span></sub>'
      }
    ],
    steps: [
      'Выпишите все линейные ограничения ресурсов и x ≥ 0, y ≥ 0.',
      'Найдите угловые точки: пересечения прямых с осями и друг с другом.',
      'Подставьте вершины в P; если изделия неделимые — проверьте ближайшие целые (x, y) внутри области.'
    ]
  }
];
