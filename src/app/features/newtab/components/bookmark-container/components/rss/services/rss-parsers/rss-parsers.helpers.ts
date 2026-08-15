export function childText(payload: { parent: Element; localName: string }): string | undefined {
  const { parent, localName } = payload;
  return findDirectChild({ parent, localName })?.textContent?.trim() || undefined;
}

export function findDirectChild(payload: { parent: Element; localName: string }): Element | undefined {
  const { parent, localName } = payload;
  for (const child of Array.from(parent.children)) {
    if (child.localName === localName) return child;
  }
  return undefined;
}

export function namespacedText(payload: {
  parent: Element;
  namespaceURI: string;
  localName: string;
}): string | undefined {
  const { parent, namespaceURI, localName } = payload;
  const el = parent.getElementsByTagNameNS(namespaceURI, localName)[0];
  return el?.textContent?.trim() || undefined;
}

export function parseDate(payload: { raw: string }): Date | undefined {
  const { raw } = payload;
  if (!raw) {
    return undefined;
  }
  const date = new Date(raw);
  return isNaN(date.getTime()) ? undefined : date;
}

export function stripHtml(payload: { html: string }): string {
  const { html } = payload;
  if (!html?.trim()) {
    return "";
  }
  const div = document.createElement("div");
  div.innerHTML = html;
  return (div.textContent ?? div.innerText ?? "").replace(/\s+/g, " ").trim();
}
