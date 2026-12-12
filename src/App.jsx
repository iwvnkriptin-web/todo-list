import { useState } from 'react';

const KEY = 'zadachi.tasks.v1';
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return { tasks: [], error: '' };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(t => t && typeof t.id === 'string' && typeof t.text === 'string' && typeof t.done === 'boolean')) throw new Error('Invalid data');
    return { tasks: parsed, error: '' };
  } catch { return { tasks: [], error: 'Не удалось прочитать задачи. Проверьте доступ к хранилищу браузера.' }; }
}
export function App() {
  const [initial] = useState(load);
  const [tasks, setTasks] = useState(initial.tasks);
  const [input, setInput] = useState('');
  const [error, setError] = useState(initial.error);
  const completed = tasks.filter(task => task.done).length;
  function save(next) {
    try { localStorage.setItem(KEY, JSON.stringify(next)); setTasks(next); setError(''); return true; }
    catch { setError('Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера.'); return false; }
  }
  function add(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text || initial.error) return;
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if (save([...tasks, { id, text, done: false }])) setInput('');
  }
  return <main className="app">
    <section className="workspace" aria-labelledby="page-title">
      <header className="brand"><span className="brand-mark" aria-hidden="true">●</span><span>quiet focus</span><span className="brand-caption">ЛИЧНОЕ ПРОСТРАНСТВО</span></header>
      <div className="content">
        <div className="heading"><div><p className="eyebrow">ВАШ СПИСОК</p><h1 id="page-title">Задачи</h1></div><div className="progress"><div className="progress-label"><span>Выполнено</span><span>{completed} / {tasks.length}</span></div><progress value={completed} max={tasks.length || 1} aria-label={`Выполнено ${completed} из ${tasks.length} задач`} /></div></div>
        <form className="add-form" onSubmit={add}>
          <label className="visually-hidden" htmlFor="task-input">Новая задача</label>
          <input id="task-input" value={input} onChange={event => setInput(event.target.value)} placeholder="Новая задача" autoComplete="off" disabled={!!initial.error} />
          <button className="add-button" type="submit" disabled={!!initial.error}><span aria-hidden="true" className="plus">+</span><span>Добавить</span></button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="list-heading"><span>МОИ ЗАДАЧИ</span><span>{tasks.length}</span></div>
        {!tasks.length && !initial.error ? <div className="empty"><p>Задач пока нет</p><span>Добавьте первую задачу выше.</span></div> : <ul className="tasks" aria-label="Список задач">
          {tasks.map(task => <li className="task" key={task.id}>
            <label className="task-label"><input type="checkbox" checked={task.done} onChange={() => save(tasks.map(t => t.id === task.id ? { ...t, done: !t.done } : t))} aria-label={`${task.done ? 'Вернуть в активные' : 'Отметить выполненной'}: ${task.text}`} /><span className={task.done ? 'task-text done' : 'task-text'}>{task.text}</span></label>
            <button type="button" className="delete-button" onClick={() => save(tasks.filter(t => t.id !== task.id))} aria-label={`Удалить задачу: ${task.text}`} title="Удалить задачу">Удалить</button>
          </li>)}
        </ul>}
      </div>
    </section>
  </main>;
}
