(() => {
  const key = "site:" + location.origin;
  const root = document.documentElement;
  const highlightName = "coga-reading-numbers";
  const skip =
    'script,style,noscript,textarea,input,select,pre,code,kbd,samp,svg,math,[role="textbox"],[contenteditable]:not([contenteditable="false"])';
  // Track ranges by text node so live pages only rescan changed subtrees.
  let numbers;
  let ranges;
  function update(node) {
    for (const range of ranges.get(node) || []) numbers.delete(range);
    ranges.delete(node);
    if (
      !node.isConnected ||
      !node.parentElement ||
      !/\p{Nd}/u.test(node.data) ||
      node.parentElement.closest(skip)
    )
      return;
    const matches = [];
    for (const match of node.data.matchAll(
      /\p{Nd}+(?:[.,:/\u00a0\u202f-]\p{Nd}+)*/gu,
    )) {
      const range = new StaticRange({
        startContainer: node,
        endContainer: node,
        startOffset: match.index,
        endOffset: match.index + match[0].length,
      });
      numbers.add(range);
      matches.push(range);
    }
    ranges.set(node, matches);
  }
  function scan(node) {
    if (node.nodeType === Node.TEXT_NODE) return update(node);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) update(walker.currentNode);
  }
  const changes = new MutationObserver((records) => {
    const dirty = new Set();
    for (const record of records) {
      if (record.type === "childList") {
        record.addedNodes.forEach((node) => dirty.add(node));
        record.removedNodes.forEach((node) => dirty.add(node));
      } else dirty.add(record.target);
    }
    dirty.forEach(scan);
  });
  function apply(settings = {}) {
    for (const name of ["headings", "links", "font", "justify", "cursor"]) {
      root.classList.toggle("coga-reading-" + name, settings[name] === true);
    }
    if (Boolean(numbers) === Boolean(settings.numbers)) return;
    changes.disconnect();
    if (numbers) CSS.highlights.delete(highlightName);
    numbers = null;
    ranges = null;
    if (settings.numbers && document.body) {
      numbers = new Highlight();
      ranges = new WeakMap();
      scan(document.body);
      CSS.highlights.set(highlightName, numbers);
      changes.observe(root, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["contenteditable", "role"],
      });
    }
  }
  let revision = 0;
  async function refresh() {
    const current = ++revision;
    const data = await chrome.storage.local.get(key);
    if (current === revision) apply(data[key]);
  }
  chrome.storage.local.onChanged.addListener((delta) => {
    if (delta[key]) {
      revision++;
      apply(delta[key].newValue);
    }
  });
  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (message === "coga-site") reply({ key, host: location.host });
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) refresh();
  });
  refresh();
})();
