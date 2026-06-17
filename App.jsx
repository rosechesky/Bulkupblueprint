import React, { useState, useEffect } from "react";
import { ChevronRight, ChevronDown, Dumbbell, Flame, RotateCcw, Check, Info, X } from "lucide-react";

// ---------- DATA ----------

const WORKOUTS = {
  A: {
    name: "Workout A",
    focus: "Chest & Triceps",
    color: "#C9772E",
    exercises: [
      { id: "a1", name: "Incline Dumbbell Press", sets: 4, reps: "8-12", rest: "2 min", cue: "Control the negative. No bounce off the chest." },
      { id: "a2", name: "Flat Bench Press", sets: 4, reps: "8-12", rest: "2 min", cue: "Feet planted, slight arch, bar path stays straight." },
      { id: "a3", name: "Machine Chest Flyes", sets: 3, reps: "8-12", rest: "90 sec", cue: "Squeeze and hold for a beat at full contraction." },
      { id: "a4", name: "Cable Rope Pushdowns", sets: 3, reps: "8-12", rest: "45 sec", cue: "Elbows pinned to your sides, only forearm moves." },
      { id: "a5", name: "Cable Straight-Bar Pushdowns", sets: 3, reps: "8-12", rest: "45 sec", cue: "Same as rope - upper arm stays still, hits the other head." },
    ],
  },
  B: {
    name: "Workout B",
    focus: "Back & Biceps",
    color: "#8A8F6B",
    exercises: [
      { id: "b1", name: "Lat Pulldown", sets: 4, reps: "8-12", rest: "2 min", cue: "Pull with your elbows, not your hands." },
      { id: "b2", name: "Seated Row", sets: 4, reps: "8-12", rest: "2 min", cue: "Squeeze shoulder blades together at the end." },
      { id: "b3", name: "Row Machine", sets: 3, reps: "8-12", rest: "90 sec", cue: "Whatever variation is available - plate or pin-loaded." },
      { id: "b4", name: "Dumbbell Curls", sets: 3, reps: "8-12", rest: "60 sec", cue: "No swinging the upper arm. Alternate or both together." },
      { id: "b5", name: "Hammer Curls", sets: 3, reps: "8-12", rest: "60 sec", cue: "Neutral grip, same strict form." },
      { id: "b6", name: "Cable Bar Curl", sets: 3, reps: "8-12", rest: "60 sec", cue: "Straight bar at the bottom of the cable. Big contraction." },
    ],
  },
  C: {
    name: "Workout C",
    focus: "Legs & Shoulders",
    color: "#B5482A",
    exercises: [
      { id: "c1", name: "Goblet / Smith / Barbell Squat", sets: 4, reps: "8-12", rest: "2.5 min", cue: "Start goblet. Move to Smith or barbell once goblet weight gets hard to hold." },
      { id: "c2", name: "Leg Extension", sets: 3, reps: "8-12", rest: "90 sec", cue: "Controlled, squeeze at the top." },
      { id: "c3", name: "Hamstring Curl", sets: 3, reps: "8-12", rest: "90 sec", cue: "Balance out the quad work - don't skip this." },
      { id: "c4", name: "Dumbbell Shoulder Press", sets: 4, reps: "8-12", rest: "2 min", cue: "Slight incline on the bench. Lets you lift more, still hits front delts." },
      { id: "c5", name: "Lateral Raises", sets: 4, reps: "8-12", rest: "60 sec", cue: "Slight bend in arms, come up slightly forward, not straight out. To shoulder height." },
      { id: "c6", name: "Cable Face Pulls or Reverse Fly Machine", sets: 3, reps: "8-12", rest: "60 sec", cue: "Rope high, pull to your face, overhand grip." },
    ],
  },
};

const ABS_EXERCISES = [
  { id: "abs1", name: "Leg or Knee Raises", sets: 3, reps: "10-12", rest: "60 sec", cue: "Controlled. Pause mid-set if you need to." },
  { id: "abs2", name: "Crunches", sets: 3, reps: "10-12", rest: "60 sec", cue: "Hands on head, don't pull on it. Lift upper back only." },
  { id: "abs3", name: "Mountain Climbers", sets: 3, reps: "16-20 total", rest: "60 sec", cue: "Not cardio - slow and controlled, knee to forearm." },
];

const ROTATION_ORDER = ["A", "B", "C"];

const RULES = [
  { title: "Form before weight", body: "No swinging, no cheating reps. Lock in good form first - the weight comes after." },
  { title: "The 8-12 rule", body: "Stay in the 8-12 rep range on everything. If you hit 12 reps and could still knock out 3 or more on top of that, the weight is too light - go up next time. Can't get 8 clean reps? Bring the weight down." },
  { title: "3-4 sets per exercise", body: "That's the standard across the board unless noted otherwise." },
  { title: "The rotation never stops", body: "A, B, C, A, B, C - keep cycling, in order, no matter what day it is. Train 2 days a week or 5, it doesn't matter - whenever you show up, you just do the next letter in line." },
  { title: "Abs are separate", body: "Abs aren't tied to A, B, or C. Tack them onto the end of any workout, 2-3 times a week, whenever it fits for you." },
];

const TOTAL_WEEKS = 8;

// ---------- STORAGE HELPERS ----------

function useProgress() {
  const [completed, setCompleted] = useState({});
  const [logs, setLogs] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const c = localStorage.getItem("bub:completed");
      if (c) setCompleted(JSON.parse(c));
    } catch (e) {}
    try {
      const l = localStorage.getItem("bub:logs");
      if (l) setLogs(JSON.parse(l));
    } catch (e) {}
    setLoaded(true);
  }, []);

  const toggleComplete = (key) => {
    const next = { ...completed, [key]: !completed[key] };
    setCompleted(next);
    try {
      localStorage.setItem("bub:completed", JSON.stringify(next));
    } catch (e) {}
  };

  const setLog = (exerciseId, weekNum, field, value) => {
    const key = `${weekNum}:${exerciseId}`;
    const next = { ...logs, [key]: { ...(logs[key] || {}), [field]: value } };
    setLogs(next);
    try {
      localStorage.setItem("bub:logs", JSON.stringify(next));
    } catch (e) {}
  };

  return { completed, toggleComplete, logs, setLog, loaded };
}

// ---------- COMPONENTS ----------

function RotationDial({ activeIndex }) {
  const letters = ROTATION_ORDER;
  return (
    <div className="flex items-center gap-3">
      {letters.map((l, i) => (
        <React.Fragment key={l}>
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all`}
            style={{
              borderColor: WORKOUTS[l].color,
              background: i === activeIndex ? WORKOUTS[l].color : "transparent",
              color: i === activeIndex ? "#0E0D0C" : WORKOUTS[l].color,
            }}
          >
            {l}
          </div>
          {i < letters.length - 1 && (
            <ChevronRight size={18} className="text-stone-600" />
          )}
        </React.Fragment>
      ))}
      <RotateCcw size={16} className="text-stone-600 ml-1" />
    </div>
  );
}

function ProgressHistory({ ex, weekNum, logs }) {
  const history = [];
  for (let w = 1; w <= weekNum; w++) {
    const entry = logs[`${w}:${ex.id}`];
    if (entry && entry.weight) {
      history.push({ week: w, weight: entry.weight });
    }
  }

  if (history.length === 0) return null;

  const first = parseFloat(history[0].weight);
  const last = parseFloat(history[history.length - 1].weight);
  const climbed = !isNaN(first) && !isNaN(last) && last > first;

  return (
    <div className="bg-stone-900/60 rounded-md p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-stone-500 font-semibold uppercase tracking-wide">Your progress</span>
        {climbed && (
          <span className="text-xs text-amber-600 font-semibold">+{(last - first).toFixed(0)} lbs since week {history[0].week}</span>
        )}
      </div>
      <div className="flex items-end gap-2 overflow-x-auto pb-1">
        {history.map((h) => {
          const val = parseFloat(h.weight);
          const isCurrent = h.week === weekNum;
          return (
            <div key={h.week} className="flex flex-col items-center flex-shrink-0 min-w-[34px]">
              <div className={`text-xs font-bold mb-1 ${isCurrent ? "text-amber-600" : "text-stone-400"}`}>
                {isNaN(val) ? h.weight : val}
              </div>
              <div
                className="w-full rounded-sm"
                style={{
                  height: Math.max(6, Math.min(36, isNaN(val) ? 6 : val)),
                  background: isCurrent ? "#C9772E" : "#57534e",
                }}
              />
              <div className="text-[10px] text-stone-600 mt-1">W{h.week}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ExerciseRow({ ex, weekNum, completed, toggleComplete, logs, setLog }) {
  const [open, setOpen] = useState(false);
  const key = `${weekNum}:${ex.id}:done`;
  const logKey = `${weekNum}:${ex.id}`;
  const log = logs[logKey] || {};
  const isDone = !!completed[key];

  return (
    <div className={`border border-stone-800 rounded-lg overflow-hidden bg-stone-950/60 transition-colors ${isDone ? "border-l-4" : ""}`} style={isDone ? { borderLeftColor: "#C9772E" } : {}}>
      <button
        className="w-full flex items-center gap-3 p-4 text-left"
        onClick={() => setOpen(!open)}
      >
        <button
          onClick={(e) => { e.stopPropagation(); toggleComplete(key); }}
          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isDone ? "bg-amber-600 border-amber-600" : "border-stone-600"}`}
          aria-label={isDone ? "Mark incomplete" : "Mark complete"}
        >
          {isDone && <Check size={14} className="text-stone-950" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className={`font-semibold text-stone-100 ${isDone ? "line-through opacity-60" : ""}`}>{ex.name}</div>
          <div className="text-xs text-stone-500 mt-0.5">{ex.sets} sets &middot; {ex.reps} reps &middot; rest {ex.rest}</div>
        </div>
        <ChevronDown size={18} className={`text-stone-500 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3">
          <div className="flex items-start gap-2 text-sm text-stone-400 bg-stone-900/60 rounded-md p-3">
            <Info size={14} className="mt-0.5 flex-shrink-0 text-amber-600" />
            <span>{ex.cue}</span>
          </div>
          <ProgressHistory ex={ex} weekNum={weekNum} logs={logs} />
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-stone-500 block mb-1">Weight used</label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="lbs"
                value={log.weight || ""}
                onChange={(e) => setLog(ex.id, weekNum, "weight", e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 rounded-md px-3 py-2 text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-stone-500 block mb-1">Reps hit</label>
              <input
                type="text"
                placeholder="e.g. 10,9,8"
                value={log.reps || ""}
                onChange={(e) => setLog(ex.id, weekNum, "reps", e.target.value)}
                className="w-full bg-stone-900 border border-stone-700 rounded-md px-3 py-2 text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AbsCard({ weekNum, completed, toggleComplete, logs, setLog }) {
  return (
    <div className="space-y-3 pt-2 border-t border-stone-800">
      <div className="flex items-center gap-3 mb-1 pt-3">
        <div
          className="w-9 h-9 rounded-md flex items-center justify-center font-bold text-stone-950 flex-shrink-0"
          style={{ background: "#7A6A8C" }}
        >
          +
        </div>
        <div>
          <div className="font-bold text-stone-100 leading-tight">Abs</div>
          <div className="text-xs text-stone-500">Tack onto any workout, 2-3x a week</div>
        </div>
      </div>
      <div className="space-y-2">
        {ABS_EXERCISES.map((ex) => (
          <ExerciseRow key={ex.id} ex={ex} weekNum={weekNum} completed={completed} toggleComplete={toggleComplete} logs={logs} setLog={setLog} />
        ))}
      </div>
    </div>
  );
}

function WorkoutCard({ letter, weekNum, completed, toggleComplete, logs, setLog }) {
  const w = WORKOUTS[letter];
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 mb-1">
        <div
          className="w-9 h-9 rounded-md flex items-center justify-center font-bold text-stone-950 flex-shrink-0"
          style={{ background: w.color }}
        >
          {letter}
        </div>
        <div>
          <div className="font-bold text-stone-100 leading-tight">{w.name}</div>
          <div className="text-xs text-stone-500">{w.focus}</div>
        </div>
      </div>
      <div className="space-y-2">
        {w.exercises.map((ex) => (
          <ExerciseRow key={ex.id} ex={ex} weekNum={weekNum} completed={completed} toggleComplete={toggleComplete} logs={logs} setLog={setLog} />
        ))}
      </div>
    </div>
  );
}

function StartHere({ onBegin }) {
  return (
    <div className="max-w-2xl mx-auto px-5 py-10 space-y-8">
      <div>
        <div className="text-amber-600 text-xs font-bold tracking-widest uppercase mb-3">Built From Nothing</div>
        <h1 className="text-4xl font-black text-stone-50 leading-tight mb-3" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          THE BULK UP<br/>BLUEPRINT
        </h1>
        <p className="text-stone-400 text-lg leading-relaxed">
          8 weeks. 3 workouts. One simple rule: get a little stronger every time you walk in.
        </p>
      </div>

      <div className="bg-stone-900/60 border border-stone-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-stone-200 font-bold">
          <Flame size={18} className="text-amber-600" />
          How this works
        </div>
        <p className="text-stone-400 text-sm leading-relaxed">
          You've got three workouts - <span className="text-stone-200 font-semibold">A, B, and C</span>. You run them in order, then go back to A and start again. It doesn't matter what day of the week it is or how many days you train - just keep cycling.
        </p>
        <div className="flex justify-center py-2">
          <RotationDial activeIndex={0} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-stone-200 font-bold mb-1">The rules that actually matter</div>
        {RULES.map((r, i) => (
          <div key={i} className="flex gap-3 p-4 rounded-lg bg-stone-950/60 border border-stone-800">
            <div className="text-amber-600 font-black text-lg leading-none flex-shrink-0">{String(i+1).padStart(2,"0")}</div>
            <div>
              <div className="text-stone-100 font-semibold text-sm">{r.title}</div>
              <div className="text-stone-500 text-sm mt-0.5">{r.body}</div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={onBegin}
        className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-4 rounded-lg transition-colors text-lg"
      >
        Start Week 1
      </button>
    </div>
  );
}

function WeekNav({ current, setCurrent }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto px-5 py-3 -mx-5 scrollbar-none">
      {Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1).map((w) => (
        <button
          key={w}
          onClick={() => setCurrent(w)}
          className={`flex-shrink-0 w-11 h-11 rounded-lg font-bold text-sm flex items-center justify-center transition-colors ${
            current === w ? "bg-amber-600 text-stone-950" : "bg-stone-900 text-stone-400 border border-stone-800"
          }`}
        >
          {w}
        </button>
      ))}
    </div>
  );
}

function WeekView({ weekNum, completed, toggleComplete, logs, setLog }) {
  const [activeLetter, setActiveLetter] = useState("A");
  const activeIndex = ROTATION_ORDER.indexOf(activeLetter);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-amber-600 text-xs font-bold tracking-widest uppercase mb-1">Week {weekNum} of {TOTAL_WEEKS}</div>
        <h2 className="text-2xl font-black text-stone-50">Pick your next workout</h2>
        <p className="text-stone-500 text-sm mt-1">Same 3 workouts all 8 weeks. Tap whichever one comes next for you - it doesn't have to follow a calendar.</p>
      </div>

      <div className="flex justify-center">
        <RotationDial activeIndex={activeIndex} />
      </div>

      <div className="flex gap-2">
        {ROTATION_ORDER.map((l) => (
          <button
            key={l}
            onClick={() => setActiveLetter(l)}
            className={`flex-1 py-3 rounded-lg font-bold text-sm border transition-colors ${
              activeLetter === l ? "text-stone-950" : "text-stone-400 border-stone-800 bg-stone-950/60"
            }`}
            style={activeLetter === l ? { background: WORKOUTS[l].color, borderColor: WORKOUTS[l].color } : {}}
          >
            {l}
          </button>
        ))}
      </div>

      <WorkoutCard letter={activeLetter} weekNum={weekNum} completed={completed} toggleComplete={toggleComplete} logs={logs} setLog={setLog} />
      <AbsCard weekNum={weekNum} completed={completed} toggleComplete={toggleComplete} logs={logs} setLog={setLog} />
    </div>
  );
}

const ACCESS_PASSWORD = "BUILTFROMNOTHING";

function useAccess() {
  const [unlocked, setUnlocked] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    try {
      const r = localStorage.getItem("bub:unlocked");
      if (r === "true") setUnlocked(true);
    } catch (e) {}
    setChecked(true);
  }, []);

  const unlock = () => {
    setUnlocked(true);
    try {
      localStorage.setItem("bub:unlocked", "true");
    } catch (e) {}
  };

  return { unlocked, unlock, checked };
}

function PasswordGate({ onUnlock }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim().toUpperCase() === ACCESS_PASSWORD.toUpperCase()) {
      setError(false);
      onUnlock();
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center px-5" style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@400;500;600;700;800&display=swap');`}</style>
      <div className="max-w-sm w-full space-y-6">
        <div className="text-center">
          <div className="text-amber-600 text-xs font-bold tracking-widest uppercase mb-2">Built From Nothing</div>
          <h1 className="text-2xl font-black text-stone-50" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            ENTER YOUR ACCESS CODE
          </h1>
          <p className="text-stone-500 text-sm mt-2">This was sent to you after purchase.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            value={input}
            onChange={(e) => { setInput(e.target.value); setError(false); }}
            placeholder="Access code"
            autoFocus
            className={`w-full bg-stone-900 border ${error ? "border-red-700" : "border-stone-700"} rounded-lg px-4 py-3 text-stone-100 text-center tracking-widest font-semibold focus:outline-none focus:ring-2 focus:ring-amber-600`}
          />
          {error && <p className="text-red-500 text-sm text-center">That code didn't work. Check your purchase email and try again.</p>}
          <button
            type="submit"
            className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-3 rounded-lg transition-colors"
          >
            Unlock Program
          </button>
        </form>
        <p className="text-stone-600 text-xs text-center">Haven't bought yet? Head back to the product page to get your code.</p>
      </div>
    </div>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [currentWeek, setCurrentWeek] = useState(1);
  const { completed, toggleComplete, logs, setLog, loaded } = useProgress();
  const { unlocked, unlock, checked } = useAccess();

  if (!checked || !loaded) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <div className="text-stone-600 text-sm">Loading...</div>
      </div>
    );
  }

  if (!unlocked) {
    return <PasswordGate onUnlock={unlock} />;
  }

  return (
    <div className="min-h-screen bg-stone-950" style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@400;500;600;700;800&display=swap');
        .scrollbar-none::-webkit-scrollbar { display: none; }
      `}</style>

      {!started ? (
        <StartHere onBegin={() => setStarted(true)} />
      ) : (
        <div className="max-w-2xl mx-auto px-5 py-6 pb-16">
          <div className="flex items-center justify-between mb-2">
            <div className="text-amber-600 text-xs font-bold tracking-widest uppercase">Built From Nothing</div>
            <button onClick={() => setStarted(false)} className="text-stone-500 text-xs">Start Here</button>
          </div>
          <WeekNav current={currentWeek} setCurrent={setCurrentWeek} />
          <div className="mt-4">
            <WeekView weekNum={currentWeek} completed={completed} toggleComplete={toggleComplete} logs={logs} setLog={setLog} />
          </div>
        </div>
      )}
    </div>
  );
}
