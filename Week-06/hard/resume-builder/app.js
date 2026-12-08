let sections = JSON.parse(localStorage.getItem('resume-sections') || '[]');
const $ = id => document.getElementById(id);
function save() { localStorage.setItem('resume-sections', JSON.stringify(sections)); render(); }
function render() {
  const editor = $('editor');
  const preview = $('sections');
  editor.replaceChildren();
  preview.replaceChildren();
  sections.forEach((section, index) => {
    const row = document.createElement('article');
    row.className = 'sectionRow';
    row.draggable = true;
    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.dataset.remove = String(index);
    remove.textContent = '×';
    const title = document.createElement('b'); title.textContent = section.title; title.contentEditable = 'true'; title.dataset.field = 'title'; title.dataset.index = String(index);
    const type = document.createElement('small'); type.textContent = section.type;
    const body = document.createElement('p'); body.textContent = section.body; body.contentEditable = 'true'; body.dataset.field = 'body'; body.dataset.index = String(index);
    row.append(remove, title, type, body);
    row.addEventListener('dragstart', event => event.dataTransfer.setData('text/plain', String(index)));
    row.addEventListener('dragover', event => event.preventDefault());
    row.addEventListener('drop', event => {
      event.preventDefault();
      const from = Number(event.dataTransfer.getData('text/plain'));
      if (!Number.isInteger(from) || from < 0 || from >= sections.length || from === index) return;
      const [moved] = sections.splice(from, 1);
      sections.splice(index, 0, moved);
      save();
    });
    editor.append(row);

    const previewSection = document.createElement('section');
    const heading = document.createElement('h3'); heading.textContent = section.title;
    const paragraph = document.createElement('p'); paragraph.textContent = section.body;
    previewSection.append(heading, paragraph);
    preview.append(previewSection);
  });
}
$('add').addEventListener('submit', event => {
  event.preventDefault();
  sections.push({ type: $('type').value, title: $('title').value.trim(), body: $('body').value.trim() });
  event.target.reset();
  save();
});
$('editor').addEventListener('click', event => {
  const index = event.target.dataset.remove;
  if (index !== undefined) { sections.splice(Number(index), 1); save(); }
});
$('editor').addEventListener('focusout', event => {
  const field = event.target.dataset.field;
  const index = Number(event.target.dataset.index);
  if (field && sections[index]) { sections[index][field] = event.target.textContent.trim(); const previewSection = $('sections').children[index]; const previewTarget = previewSection?.querySelector(field === 'title' ? 'h3' : 'p'); if (previewTarget) previewTarget.textContent = sections[index][field]; localStorage.setItem('resume-sections', JSON.stringify(sections)); }
});
render();
