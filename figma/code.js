// Figma Design development plugin. All shapes and text are editable.
(async function buildInventoryPrototype() {
  const font = {
    normal: { family: "Inter", style: "Regular" },
    strong: { family: "Inter", style: "Semi Bold" },
    bold: { family: "Inter", style: "Bold" },
  };
  await Promise.all(Object.values(font).map((value) => figma.loadFontAsync(value)));
  const color = {
    paper: "ffffff", canvas: "f4f7f7", mist: "edf2f2", forest: "143b36",
    ink: "172936", muted: "526774", teal: "185b50", mint: "9cddc7",
    pale: "e6f4ef", line: "d7e2e4", border: "adbec2", table: "eff4f4",
    soft: "d5e9e4", good: "e2f4ec", goodInk: "1b5845", low: "fcf0df", lowInk: "793b15",
  };
  const paint = (hex) => ({
    type: "SOLID",
    color: {
      r: parseInt(hex.slice(0, 2), 16) / 255,
      g: parseInt(hex.slice(2, 4), 16) / 255,
      b: parseInt(hex.slice(4, 6), 16) / 255,
    },
  });
  function frame(parent, name, x, y, width, height, fill, radius = 0, border) {
    const node = figma.createFrame();
    parent.appendChild(node);
    node.name = name;
    node.resize(width, height);
    node.x = x;
    node.y = y;
    node.fills = fill ? [paint(fill)] : [];
    node.cornerRadius = radius;
    node.strokes = border ? [paint(border)] : [];
    node.strokeWeight = 1;
    node.clipsContent = false;
    return node;
  }
  function label(parent, text, x, y, size, fill, weight = "normal", width, align = "LEFT") {
    const node = figma.createText();
    parent.appendChild(node);
    node.name = text;
    node.fontName = font[weight];
    node.fontSize = size;
    node.characters = text;
    node.fills = [paint(fill)];
    node.lineHeight = { unit: "PERCENT", value: 130 };
    node.textAutoResize = "WIDTH_AND_HEIGHT";
    if (width) {
      node.textAutoResize = "HEIGHT";
      node.resize(width, node.height);
    }
    node.textAlignHorizontal = align;
    node.x = x;
    node.y = y;
    return node;
  }
  function button(parent, text, x, y, width, background, ink, border) {
    const node = frame(parent, text, x, y, width, 43, background, 8, border);
    label(node, text, 0, 11, 16, ink, "strong", width, "CENTER");
    return node;
  }
  function brand(parent, x, y, ink) {
    const mark = frame(parent, "Знак проекта", x, y, 35, 35, color.mint, 9);
    label(mark, "С", 0, 6, 18, color.forest, "bold", 35, "CENTER");
    label(parent, "Складской учёт", x + 45, y + 7, 17, ink, "bold");
  }
  function field(parent, title, x, y) {
    label(parent, title, x, y, 16, color.ink, "strong");
    return frame(parent, title, x, y + 28, 366, 43, color.paper, 8, color.border);
  }
  function navigate(node, destination) {
    return node.setReactionsAsync([{
      trigger: { type: "ON_CLICK" },
      actions: [{
        type: "NODE", destinationId: destination.id, navigation: "NAVIGATE",
        transition: null, preserveScrollPosition: false,
      }],
    }]);
  }

  const page = figma.currentPage;
  const flowName = "Складской учёт";
  if (page.flowStartingPoints.some((point) => point.name === flowName)) {
    figma.closePlugin("На странице уже есть прототип «Складской учёт».");
    return;
  }
  const left = page.children.reduce((edge, node) => Math.max(edge, node.x + node.width + 96), 0);
  const login = frame(page, "01 Авторизация", left, 0, 1000, 726, color.mist);
  const loginCard = frame(login, "Карточка авторизации", 59, 73, 882, 580, color.paper, 19);
  loginCard.clipsContent = true;
  const aside = frame(loginCard, "Информация о рабочем пространстве", 0, 0, 362, 580, color.forest);
  brand(aside, 31, 37, color.paper);
  label(aside, "Рабочее пространство", 31, 185, 16, color.mint, "strong");
  label(aside, "Остатки на складе", 31, 218, 37, color.paper, "bold", 293);
  label(aside, "Проверяйте доступное количество товаров и находите позиции, которые пора пополнить.", 31, 331, 16, color.soft, "normal", 293);
  frame(aside, "Разделитель", 31, 501, 300, 1, "4d7069");
  frame(aside, "Индикатор склада", 31, 529, 8, 8, color.mint, 4);
  label(aside, "Основной склад", 48, 521, 16, color.soft);
  label(loginCard, "Вход в систему", 438, 83, 37, color.ink, "bold");
  field(loginCard, "Логин", 438, 175);
  const password = field(loginCard, "Пароль", 438, 262);
  label(password, "Показать", 281, 12, 14, color.teal, "strong");
  const loginButton = button(loginCard, "Войти", 438, 354, 366, color.teal, color.paper);

  const stock = [
    ["SK-101", "Коробка 400 × 300", 48, 20],
    ["SK-102", "Этикетка 60 × 40", 120, 50],
    ["SK-103", "Стрейч-плёнка", 8, 12],
    ["SK-104", "Скотч упаковочный", 34, 15],
    ["SK-105", "Пакет защитный", 5, 10],
  ];
  const low = stock.filter(([, , amount, min]) => amount < min);
  const units = stock.reduce((total, [, , amount]) => total + amount, 0);

  function dashboard(x, name, filtered) {
    const view = frame(page, name, x, 0, 1000, 726, color.canvas);
    const header = frame(view, "Верхняя панель", 0, 0, 1000, 66, color.paper, 0, color.line);
    brand(header, 39, 15, color.ink);
    const overview = button(header, "Обзор", 265, 11, 94, filtered ? color.paper : color.pale, color.teal);
    const restock = button(header, "К пополнению", 371, 11, 155, filtered ? color.pale : color.paper, color.teal);
    const logout = button(header, "Выйти", 870, 11, 90, color.paper, color.ink, color.border);
    label(view, "Основной склад", 39, 98, 16, color.teal, "strong");
    label(view, "Остатки на складе", 39, 126, 37, color.ink, "bold");
    label(view, "Срез на 5 декабря 2026 г.", 761, 148, 14, color.muted);
    [
      ["Товарных позиций", stock.length, color.ink],
      ["Единиц на складе", units, color.ink],
      ["К пополнению", low.length, color.lowInk],
    ].forEach(([title, value, ink], i) => {
      const card = frame(view, title, 39 + 312 * i, 192, 298, 92, color.paper, 11, color.line);
      label(card, title, 15, 13, 16, color.muted);
      label(card, String(value), 15, 36, 31, ink, "bold");
    });
    const data = filtered ? low : stock;
    const table = frame(view, "Номенклатура", 39, 304, 922, 139 + 42 * data.length, color.paper, 11, color.line);
    label(table, "Номенклатура", 16, 17, 23, color.ink, "bold");
    button(table, "Название или артикул", 503, 9, 213, color.paper, color.muted, color.border);
    button(table, "По артикулу", 727, 9, 179, color.paper, color.ink, color.border);
    const positions = [16, 167, 468, 590, 718];
    const columns = frame(table, "Заголовки таблицы", 1, 63, 920, 38, color.table);
    ["Артикул", "Наименование", "Остаток", "Минимум", "Статус"].forEach((title, i) => {
      label(columns, title, positions[i], 10, 14, color.ink, "strong");
    });
    data.forEach(([sku, title, amount, min], i) => {
      const row = frame(table, sku, 1, 101 + i * 42, 920, 42, color.paper);
      [sku, title, String(amount), String(min)].forEach((value, j) => {
        label(row, value, positions[j], 10, 16, j === 0 ? color.teal : color.ink, j === 0 ? "strong" : "normal");
      });
      const isLow = amount < min;
      const tag = frame(row, "Статус позиции", positions[4], 8, isLow ? 98 : 82, 26, isLow ? color.low : color.good, 5);
      label(tag, isLow ? "Пополнить" : "В норме", 8, 4, 14, isLow ? color.lowInk : color.goodInk, "strong");
      frame(row, "Граница строки", 0, 41, 920, 1, color.line);
    });
    label(table, "Показано " + data.length + " из " + stock.length + " позиций", 16, 110 + 42 * data.length, 14, color.muted);
    return { view, overview, restock, logout };
  }

  const overview = dashboard(left + 1096, "02 Дашборд", false);
  const replenish = dashboard(left + 2192, "03 Позиции к пополнению", true);
  await Promise.all([
    navigate(loginButton, overview.view),
    navigate(overview.restock, replenish.view),
    navigate(replenish.overview, overview.view),
    navigate(overview.logout, login),
    navigate(replenish.logout, login),
  ]);
  page.flowStartingPoints = [...page.flowStartingPoints, { nodeId: login.id, name: flowName }];
  page.selection = [login, overview.view, replenish.view];
  figma.viewport.scrollAndZoomIntoView(page.selection);
  figma.closePlugin("Создан прототип «Складской учёт».");
})().catch((error) => figma.closePlugin("Ошибка сборки: " + error.message));
