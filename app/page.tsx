"use client";

import { useEffect, useMemo, useState } from "react";

type Priority = "高" | "中" | "低";
type Subtask = { id: number; title: string; done: boolean };
type Task = {
  id: number; title: string; owner: string; due: string; priority: Priority;
  category: string; subtasks: Subtask[]; expanded?: boolean;
};

const initialTasks: Task[] = [
  { id: 1, title: "内部監査（病理部門）の事前準備", owner: "佐藤", due: "2026-08-14", priority: "高", category: "ISO・監査", expanded: true,
    subtasks: [
      { id: 11, title: "前回の指摘事項を確認", done: true },
      { id: 12, title: "力量評価記録の不足を確認", done: false },
      { id: 13, title: "温度管理表を監査用フォルダへ格納", done: false },
      { id: 14, title: "当日の担当者へリマインド", done: false },
    ] },
  { id: 2, title: "HE染色液のロット切替", owner: "田中", due: "2026-08-11", priority: "高", category: "精度管理",
    subtasks: [{ id: 21, title: "新旧ロットの並行染色", done: true }, { id: 22, title: "染色性を確認し記録", done: false }] },
  { id: 3, title: "8月度の教育記録を更新", owner: "鈴木", due: "2026-08-21", priority: "中", category: "教育・力量",
    subtasks: [{ id: 31, title: "対象者の受講状況を確認", done: false }, { id: 32, title: "教育記録へ承認を依頼", done: false }] },
  { id: 4, title: "包埋センター定期点検", owner: "高橋", due: "2026-08-28", priority: "低", category: "機器管理",
    subtasks: [{ id: 41, title: "清掃と動作確認", done: false }] },
];

function displayDate(value: string) {
  const d = new Date(`${value}T00:00:00`);
  return `${d.getMonth() + 1}/${d.getDate()}（${"日月火水木金土"[d.getDay()]}）`;
}

export default function Home() {
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState("すべて");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("中");
  const [due, setDue] = useState("2026-08-17");
  const [owner, setOwner] = useState("自分");
  const [category, setCategory] = useState("ISO・監査");
  const [toast, setToast] = useState("");
  const [undo, setUndo] = useState<{taskId:number;subId:number;done:boolean}|null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("patho-task-data");
    if (saved) { try { setTasks(JSON.parse(saved)); } catch { /* keep sample data */ } }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem("patho-task-data", JSON.stringify(tasks)); }, [tasks, loaded]);
  useEffect(() => {
    const focusSearch = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); document.getElementById("task-search")?.focus(); } };
    window.addEventListener("keydown", focusSearch); return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const filtered = useMemo(() => tasks.filter(t => {
    const complete = t.subtasks.length > 0 && t.subtasks.every(s => s.done);
    const byTab = filter === "すべて" || (filter === "未完了" && !complete) || (filter === "完了" && complete) || t.priority === filter || t.category === filter;
    return byTab && t.title.toLowerCase().includes(query.toLowerCase());
  }), [tasks, filter, query]);

  const toggleTask = (id: number) => setTasks(ts => ts.map(t => t.id === id ? { ...t, expanded: !t.expanded } : t));
  const toggleSubtask = (taskId: number, subId: number) => setTasks(ts => ts.map(t => t.id === taskId ? { ...t, subtasks: t.subtasks.map(s => { if(s.id!==subId)return s; setUndo({taskId,subId,done:s.done}); setToast(s.done?"未完了に戻しました":"作業を完了しました"); return { ...s, done: !s.done }; }) } : t));
  const addSubtask = (taskId: number, value: string) => {
    if (!value.trim()) return;
    setTasks(ts => ts.map(t => t.id === taskId ? { ...t, subtasks: [...t.subtasks, { id: Date.now(), title: value.trim(), done: false }] } : t));
  };
  const addTask = () => {
    if (!title.trim()) return;
    setTasks(ts => [{ id: Date.now(), title: title.trim(), owner: owner.trim() || "未設定", due, priority, category, expanded: true, subtasks: [] }, ...ts]);
    setTitle(""); setShowForm(false); setToast("タスクを追加しました"); setTimeout(() => setToast(""), 2200);
  };

  const openCount = tasks.filter(t => t.subtasks.length === 0 || !t.subtasks.every(s => s.done)).length;
  const doneCount = tasks.reduce((n, t) => n + t.subtasks.filter(s => s.done).length, 0);
  const totalSub = tasks.reduce((n, t) => n + t.subtasks.length, 0);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">P</div>
        <div><h1>Patho Task</h1><p>病理検査室・品質管理</p></div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <button className="new-button" onClick={() => setShowForm(true)}><span>＋</span> 新しいタスク</button>
          <nav aria-label="タスクの絞り込み">
            {[["すべて", "▦", tasks.length], ["未完了", "◷", openCount], ["高", "!", tasks.filter(t=>t.priority==="高").length], ["完了", "✓", tasks.length-openCount]].map(([name, icon, count]) => (
              <button key={name} className={filter === name ? "active" : ""} onClick={() => setFilter(String(name))}><span>{icon}</span>{name === "高" ? "優先度：高" : name}<b>{count}</b></button>
            ))}
          </nav>
          <div className="sidebar-section"><p>区分</p>{["ISO・監査", "精度管理", "教育・力量", "機器管理"].map((x,i)=><button className={filter===x?"active":""} onClick={()=>setFilter(x)} key={x}><i className={`cat c${i}`} />{x}</button>)}</div>
          <div className="iso-note"><span>ISO 15189</span><p>入力内容はこの端末に自動保存されます</p></div>
        </aside>

        <section className="content">
          <div className="content-head">
            <div><p className="eyebrow">2026年8月10日（月）</p><h2>今日の業務</h2><p>優先度の高いタスクから確認しましょう。</p></div>
            <label className="search"><span>⌕</span><input id="task-search" aria-label="タスクを検索" placeholder="タスクを検索" value={query} onChange={e=>setQuery(e.target.value)} /><kbd>Ctrl K</kbd></label>
          </div>

          <div className="summary">
            <div><span className="summary-icon red">!</span><p>期限が近い</p><strong>2</strong><small>件</small></div>
            <div><span className="summary-icon blue">◷</span><p>未完了タスク</p><strong>{openCount}</strong><small>件</small></div>
            <div className="progress-card"><p>今月の進捗</p><strong>{totalSub ? Math.round(doneCount/totalSub*100) : 0}%</strong><div className="progress"><i style={{width:`${totalSub ? doneCount/totalSub*100 : 0}%`}} /></div><small>{doneCount} / {totalSub} 作業完了</small></div>
          </div>

          <div className="list-toolbar"><h3>{filter === "すべて" ? "タスク一覧" : filter}</h3><span>{filtered.length}件</span><small>期限が近い順</small></div>
          <div className="task-list">
            {filtered.map(task => {
              const done = task.subtasks.filter(s=>s.done).length;
              return <article className={`task-card priority-${task.priority}`} key={task.id}>
                <button className="task-main" onClick={()=>toggleTask(task.id)} aria-expanded={!!task.expanded}>
                  <span className="chevron">{task.expanded ? "⌄" : "›"}</span>
                  <span className={`priority-badge p-${task.priority}`}>{task.priority}</span>
                  <span className="task-info"><strong>{task.title}</strong><small><span className="category">{task.category}</span><span>担当：{task.owner}</span><span className={task.priority === "高" ? "due urgent" : "due"}>▣ {displayDate(task.due)} まで</span></small></span>
                  <span className="task-progress"><b>{done}</b> / {task.subtasks.length}<i><em style={{width:`${task.subtasks.length ? done/task.subtasks.length*100 : 0}%`}} /></i></span>
                </button>
                {task.expanded && <div className="subtasks">
                  {task.subtasks.map(sub=><label key={sub.id} className={sub.done ? "checked" : ""}><input type="checkbox" checked={sub.done} onChange={()=>toggleSubtask(task.id,sub.id)} /><span>{sub.title}</span></label>)}
                  <SubtaskInput onAdd={v=>addSubtask(task.id,v)} />
                </div>}
              </article>;
            })}
          </div>
        </section>
      </div>

      {showForm && <div className="modal-backdrop" onMouseDown={()=>setShowForm(false)}><section className="modal" onMouseDown={e=>e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="new-title">
        <button className="close" onClick={()=>setShowForm(false)} aria-label="閉じる">×</button><p className="eyebrow">かんたん登録</p><h2 id="new-title">新しいタスク</h2><p>まずは3項目だけ。細かい作業はあとから追加できます。</p>
        <label>タスク名<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder="例：内部監査の事前準備" /></label>
        <div className="form-row"><label>期限<input type="date" value={due} onChange={e=>setDue(e.target.value)} /></label><fieldset><legend>優先度</legend><div className="segmented">{(["高","中","低"] as Priority[]).map(p=><button type="button" className={priority===p?"selected":""} onClick={()=>setPriority(p)} key={p}>{p}</button>)}</div></fieldset></div>
        <div className="form-row"><label>担当者<input value={owner} onChange={e=>setOwner(e.target.value)} placeholder="氏名またはチーム" /></label><label>区分<select value={category} onChange={e=>setCategory(e.target.value)}>{["ISO・監査","精度管理","教育・力量","機器管理","その他"].map(x=><option key={x}>{x}</option>)}</select></label></div>
        <div className="modal-actions"><button onClick={()=>setShowForm(false)}>キャンセル</button><button className="primary" onClick={addTask} disabled={!title.trim()}>追加する</button></div>
      </section></div>}
      {toast && <div className="toast">✓ {toast}{undo&&<button onClick={()=>{setTasks(ts=>ts.map(t=>t.id===undo.taskId?{...t,subtasks:t.subtasks.map(s=>s.id===undo.subId?{...s,done:undo.done}:s)}:t));setUndo(null);setToast("取り消しました");}}>元に戻す</button>}</div>}
    </main>
  );
}

function SubtaskInput({ onAdd }: { onAdd: (value: string) => void }) {
  const [value, setValue] = useState("");
  return <div className="subtask-add"><span>＋</span><input aria-label="作業項目を追加" placeholder="作業を追加（Enterで確定）" value={value} onChange={e=>setValue(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){onAdd(value);setValue("");}}} /></div>;
}
