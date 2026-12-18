"use client";
import { useEffect, useState } from "react";
import icons from "./icons.json";

export function Icon({ name = "desk", size = 16, ...props }) {
  const id = { logo: "0", desk: "1", book: "2", flow: "7", sidebar: "r" }[name];
  if (id)
    return (
      <svg
        viewBox={name === "logo" ? "0 0 22 22" : "0 0 24 24"}
        width={size}
        height={size}
        fill="currentColor"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: icons[id] }}
        {...props}
      />
    );
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      {name === "fibi" ? (
        <>
          <circle cx="12" cy="12" r="11" fill="currentColor" />
          <path
            d="M8 9v4m8-4v4"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      ) : name === "search" ? (
        <>
          <circle cx="10" cy="10" r="6" stroke="currentColor" strokeWidth="1.6" />
          <path d="m15 15 5 5" stroke="currentColor" strokeWidth="1.6" />
        </>
      ) : name === "chevron" ? (
        <path d="m8 10 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
      ) : (
        <>
          <rect x="5" y="5" width="14" height="14" rx="4" stroke="currentColor" />
          <path d="M9 12h6m-3-3v6" stroke="currentColor" />
        </>
      )}
    </svg>
  );
}

export function useTime(replay, duration = 30000) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const start = performance.now();
    setT(0);
    const id = setInterval(() => setT((performance.now() - start) % duration), 60);
    return () => clearInterval(id);
  }, [replay, duration]);
  return t;
}

const names = [
  "Nusrat Jahan",
  "Tariqul Islam",
  "Sadia Rahman",
  "Kamrul Hasan",
  "Farhana Akter",
];
const departments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
];
const previews = [
  "Can I confirm my 10:30 AM video slot?",
  "Uploaded my latest MRI report for review",
  "Pediatric fever follow-up consultation",
  "Need prescription renewal for skin care",
  "Rescheduling Thursday clinic visit",
];

function Orb({ i = 0, small = false }) {
  return <span className={"avatar avatar-" + i + (small ? " small" : "")} />;
}

function Bubble({ children, right = false, note = false, meta = true }) {
  return (
    <div className={"message " + (right ? "right " : "") + (note ? "note" : "")}>
      <Orb small />
      <div className="message-bubble">
        {children}
        {meta && <small>{right ? "Sent · now" : "now"}</small>}
      </div>
    </div>
  );
}

const reply =
  "Hi Nusrat, your 10:30 AM Cardiology video slot with Dr. Ahmed Hasan is confirmed. Your meeting link and receipt are ready in your dashboard.";

export function Desk({ time }) {
  const t = Math.min(time, 26330);
  const starter = t < 4290;
  const initialList = t < 3120;
  const listNames = initialList
    ? [
        "Tariqul Islam",
        "Nusrat Jahan",
        "Rafiq Ahmed",
        "Meher Afroze",
        "Kamrul Hasan",
        "Farhana Akter",
        "Tanvir Alam",
        "Sadia Rahman",
      ]
    : names;
  const listDepts = initialList
    ? [
        "Neurology",
        "Cardiology",
        "General",
        "Pediatrics",
        "Dermatology",
        "Orthopedics",
        "Cardiology",
        "Pediatrics",
      ]
    : departments;
  const listPreviews = initialList
    ? [
        "Thank you, prescription downloaded!",
        "Can I confirm my 10:30 AM video slot?",
        "Checking lab report upload status",
        "Child vaccination slot availability",
        "Need prescription renewal for skin care",
        "Rescheduling Thursday clinic visit",
        "Blood pressure log attached for visit",
        "Pediatric fever follow-up consultation",
      ]
    : previews;
  const note = t > 11200 && t < 14600;
  const copilot = t > 15100 && t < 20500;
  const typing =
    t > 12900 && t < 14300
      ? "@Dr.Ahmed patient ECG report is attached for 10:30 AM.".slice(
          0,
          Math.floor((t - 12900) / 22)
        )
      : t > 18500 && t < 20300
        ? reply
        : "";

  return (
    <div className="desk scene-art" aria-hidden="true">
      <div className="desk-list card">
        <div className="list-head">
          <span className="circle">
            <Icon name="sidebar" />
          </span>
          <span>
            {t < 1560
              ? "All consults"
              : t < 3120
                ? "Video queue"
                : "Confirmed visits"}{" "}
            <em>({t < 1560 ? 24 : t < 3120 ? 8 : 5})</em>
          </span>
          <span className="mini-pill">Open</span>
          <span className="mini-pill">Today</span>
        </div>
        {listNames.map((n, i) => (
          <div className={"contact " + (i === 0 ? "selected" : "")} key={n}>
            <Orb i={initialList ? [2, 0, 3, 4, 3, 4, 3, 2][i] : i} />
            <div className="contact-text">
              <div>
                {n}{" "}
                <span className={"company co-" + i}>
                  <b>{["♥", "✦", "✚", "◈", "▣"][i % 5]}</b> {listDepts[i]}
                </span>
              </div>
              <p>
                {i === 0 && t > 21400
                  ? "Hi Nusrat, your 10:30 AM Cardiology..."
                  : listPreviews[i]}
              </p>
            </div>
            <span className="contact-time">
              {i === 0 ? (
                <>
                  <mark>⌛10m</mark> 15m
                </>
              ) : (
                ["", "◷ 25m", "1h", "◷ 2h", "◷ 3h"][i]
              )}
            </span>
          </div>
        ))}
        {t > 1560 && t < 4550 && (
          <div className="view-note">
            {t < 3120 ? "Mode: Online Video" : "Verified Specialists · Paid Slots"}
          </div>
        )}
      </div>

      <div className="desk-thread card">
        <div className="thread-head">
          <Orb i={starter ? 2 : 0} />
          <span>{starter ? "Tariqul Islam" : "Nusrat Jahan"}</span>
          <div className="thread-tools">
            <span className="circle">···</span>
            <span className="circle">☾</span>
            <span className="black-pill">● Complete</span>
          </div>
        </div>
        <div
          className={
            "thread-messages " + (t > 21400 ? "scroll-messages" : "")
          }
        >
          {starter ? (
            <>
              <Bubble>Where can I download my digital prescription?</Bubble>
              <Bubble right>
                Open Patient Dashboard → My Appointments → Download Prescription.
              </Bubble>
              <Bubble>Thank you, prescription downloaded!</Bubble>
            </>
          ) : (
            <>
              <Bubble>
                Can I confirm my 10:30 AM Cardiology video slot for today?
              </Bubble>
              {t > 5500 && t < 7150 && (
                <Bubble right meta={false}>
                  Checking slot<span className="dots">...</span>
                </Bubble>
              )}
              {t > 7150 && (
                <Bubble right>
                  Slot 10:30–11:00 AM is reserved with no collision. Complete
                  payment to lock it in.
                  <div className="sources">
                    Clinic Info
                    <p>
                      MediConnect Heart Center <span>↗</span>
                    </p>
                  </div>
                </Bubble>
              )}
              {t > 8450 && (
                <Bubble>Payment completed! I also attached my ECG summary.</Bubble>
              )}
              {t > 9750 && (
                <p className="thread-event">
                  now　Slot verified &amp; assigned to Dr. Ahmed Hasan
                </p>
              )}
              {t > 14300 && (
                <Bubble right note>
                  @Dr.Ahmed patient ECG report is attached for 10:30 AM.
                </Bubble>
              )}
              {t > 20300 && <Bubble right>{reply}</Bubble>}
            </>
          )}
        </div>

        <div className={"composer " + (note ? "composer-note" : "")}>
          <div>☷ {note ? "Clinic Note" : "Reply"}⌄</div>
          <div className="draft">
            {typing || <span>Type prescription or reply...</span>}
          </div>
          <div className="composer-tools">
            <span>ϟ　▣　☻　◩　···</span>
            <span className={"send " + (typing ? "ready" : "")}>
              {note ? "Save note" : "Send"}
            </span>
          </div>
          {t > 11900 && t < 12900 && (
            <div className="mention">
              <Orb i={2} small /> Dr. Ahmed <small>ahmed@mediconnect.com</small>
            </div>
          )}
        </div>
      </div>

      <div className="desk-details card">
        <div className="details-tabs">
          <span className={!copilot ? "active" : ""}>Details</span>
          <span className={copilot ? "active" : ""}>AI Triage</span>
          <Icon name="sidebar" size={14} />
        </div>
        {copilot ? (
          <div className="copilot">
            <p className="cop-question">Summarize patient visit readiness</p>
            {t < 17300 ? (
              <p className="thinking">✦ Checking slot, payment &amp; records...</p>
            ) : (
              <>
                <p>
                  Slot is collision-free and payment is verified. ECG summary is
                  ready for Dr. Ahmed Hasan.
                </p>
                <div className="cop-answer">
                  {reply}
                  <div className="mini-pill">
                    {t > 18500 ? "✓ Added to reply" : "↙ Add to reply"}
                  </div>
                </div>
                <small>Attached Records</small>
                <p>▣ ECG Summary · Today</p>
                <p>◷ Payment Receipt #MC-2041</p>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="detail-group">
              <div>
                <span>Specialist</span>
                <span>
                  {starter || t > 9750 ? (
                    <>
                      <Orb i={2} small /> Dr. Ahmed
                    </>
                  ) : (
                    "Matching..."
                  )}
                </span>
              </div>
              {!starter && (
                <>
                  <div>
                    <span>Mode</span>
                    <span>↗ Online Video</span>
                  </div>
                  <div>
                    <span>Wait</span>
                    <mark>⌛ 10m</mark>
                  </div>
                </>
              )}
            </div>
            <div className="detail-group">
              <h4>
                ♟ Patient details <span>⌃</span>
              </h4>
              <div>
                <span>Name</span>
                <span>{starter ? "Tariqul Islam" : "Nusrat Jahan"}</span>
              </div>
              <div>
                <span>Department</span>
                <span>{starter ? "Neurology" : "Cardiology"}</span>
              </div>
            </div>
            <div className="detail-group">
              <h4>
                ▥ Booking summary <span>⌃</span>
              </h4>
              <div>
                <span>Clinic</span>
                <span>MediConnect Care</span>
              </div>
              <div>
                <span>Status</span>
                <span>Confirmed</span>
              </div>
              <div>
                <span>Fee</span>
                <span>{starter ? "$60" : "$50"}</span>
              </div>
              <div>
                <span>Time</span>
                <span>10:30 AM</span>
              </div>
            </div>
            {t > 21400 && (
              <div className="detail-group requests">
                <h4>
                  ▧ Prescription <span>⌃</span>
                </h4>
                <small>Follow-up</small>
                <p>
                  {t > 23400
                    ? "Digital Rx issued & PDF ready"
                    : "Preparing consultation notes..."}
                </p>
                {t > 24500 ? (
                  <div className="mini-pill">✓ Sent to patient</div>
                ) : (
                  <div className="shimmer" />
                )}
              </div>
            )}
          </>
        )}
      </div>
      {t > 11000 && t < 11800 && (
        <div className="reply-menu">
          <p>☷ Reply</p>
          <p className="chosen">▧ Clinic Note</p>
        </div>
      )}
    </div>
  );
}

function Log({ title, children }) {
  return (
    <div className="agent-log">
      <small>{title}</small>
      {children}
    </div>
  );
}

function LogRow({ title, children, active }) {
  return (
    <div className={active ? "log-row active" : "log-row"}>
      <span>● {title}</span>
      <p>{children}</p>
    </div>
  );
}

export function Agent({ time }) {
  const t = Math.min(time, 27194);
  const first = "I have chest tightness and mild dizziness since morning.";
  const draft =
    t < 1900
      ? first.slice(0, Math.max(0, (t - 250) / 33))
      : t > 7650 && t < 9000
        ? "Yes, reserve 10:30 AM".slice(0, (t - 7650) / 45)
        : t > 14900 && t < 16900
          ? "Can I upload my blood pressure log before the call?".slice(
              0,
              (t - 14900) / 31
            )
          : "";

  return (
    <div className="agent scene-art" aria-hidden="true">
      <Log title="READS">
        {t > 2300 && (
          <LogRow title="patient_profile" active={t < 5100}>
            Name: Nusrat Jahan · Role: Patient
            <br />
            Location: Dhaka
          </LogRow>
        )}
        {t > 5100 && (
          <LogRow title="analyze_symptoms" active={t < 12000}>
            Symptoms: chest tightness, dizziness · Recommended: Cardiology
          </LogRow>
        )}
        {t > 12000 && (
          <LogRow title="reserve_specialist_slot" active={t < 18800}>
            Dr. Ahmed Hasan · 10:30 AM · Collision check passed
          </LogRow>
        )}
      </Log>

      <div className="agent-phone">
        <header>
          <span>‹</span>
          <b>
            {t < 23900 ? <Icon name="fibi" size={20} /> : <Orb i={2} />}{" "}
            {t < 23900 ? "MediConnect AI" : "Dr. Ahmed"}
          </b>
          <span>···</span>
        </header>
        <div
          className={"agent-messages " + (t > 16900 ? "agent-scrolled" : "")}
          style={{ transform: t > 16900 ? "translateY(0)" : "" }}
        >
          {t > 1900 && (
            <div className="customer-msg">
              I have chest tightness and mild dizziness since morning.
            </div>
          )}
          {t > 2250 && t < 5800 && (
            <div className="agent-thinking">
              ✦{" "}
              {t < 3300
                ? "Analyzing symptoms…"
                : t < 4600
                  ? "Matching Cardiology specialists…"
                  : "Found verified specialist"}
            </div>
          )}
          {t > 5800 && (
            <div className="agent-bubble">
              Based on your symptoms, consulting a <b>Cardiologist</b> is
              recommended. (AI guidance does not replace medical advice.)
            </div>
          )}
          {t > 7300 && (
            <div className="agent-bubble">
              Dr. Ahmed Hasan has an open slot today at 10:30 AM ($50). Reserve
              it now?
              <small>MediConnect AI · Now</small>
            </div>
          )}
          {t > 9000 && <div className="customer-msg">Yes, reserve 10:30 AM</div>}
          {t > 9300 && t < 12400 && (
            <div className="agent-thinking">
              ✦{" "}
              {t < 9900
                ? "Checking slot collision…"
                : t < 11200
                  ? "Reserving 10:30 AM slot…"
                  : "Slot reserved"}
            </div>
          )}
          {t > 12400 && (
            <div className="agent-bubble">
              Reserved! Your slot is held and ready for confirmation.
              <small>MediConnect AI · Now</small>
            </div>
          )}
          {t > 16900 && (
            <div className="customer-msg">
              Can I upload my blood pressure log before the call?
            </div>
          )}
          {t > 17200 && t < 19400 && (
            <div className="agent-thinking">
              ✦ {t < 18200 ? "Preparing portal…" : "Connecting Dr. Ahmed…"}
            </div>
          )}
          {t > 19400 && (
            <div className="agent-bubble">
              Yes, I’ve notified Dr. Ahmed Hasan with your symptom summary.
              <small>MediConnect AI · Now</small>
            </div>
          )}
          {t > 20700 && t < 22400 && (
            <div className="agent-event">◷ Waiting for specialist</div>
          )}
          {t > 22400 && (
            <div className="agent-event">
              <Orb i={2} small /> Dr. Ahmed joined the consultation
            </div>
          )}
          {t > 22900 && t < 24400 && <div className="agent-thinking">•••</div>}
          {t > 24400 && (
            <div className="agent-bubble">
              Hi Nusrat, I’ve reviewed your symptoms. Please share your BP log
              and let’s begin.
              <small>Dr. Ahmed · Now</small>
            </div>
          )}
        </div>
        <div className={"agent-compose " + (draft ? "has-draft" : "")}>
          {draft || <span>Describe your symptoms...</span>}
          <b>↑</b>
        </div>
      </div>

      <Log title="DOES">
        {t > 3300 && (
          <LogRow title="recommend_department" active={t < 4600}>
            {t < 4600
              ? "Evaluating Cardiology match…"
              : "Department: Cardiology"}
          </LogRow>
        )}
        {t > 5800 && (
          <LogRow title="show_specialist_slots" active={t < 9900}>
            Dr. Ahmed Hasan · 10:30 AM
          </LogRow>
        )}
        {t > 9900 && (
          <LogRow title="prevent_double_booking" active={t < 11200}>
            {t < 11200 ? "Verifying slot availability…" : "Slot locked cleanly"}
          </LogRow>
        )}
        {t > 12400 && (
          <LogRow title="notify_patient" active={t < 18200}>
            Booking reference created
          </LogRow>
        )}
        {t > 18200 && (
          <LogRow title="handoff_to_specialist" active>
            Connecting Dr. Ahmed Hasan...
          </LogRow>
        )}
      </Log>
    </div>
  );
}

function WorkflowNode({ className = "", label, children, style }) {
  return (
    <div className={"workflow-node " + className} style={style}>
      <div className="node-label">{label}</div>
      <div className="node-body">{children}</div>
    </div>
  );
}

export function Workflows({ time }) {
  const t = Math.min(time, 14800);
  const zoom = t > 9500;
  const menu =
    t > 3000 && t < 3850
      ? "action"
      : t > 4550 && t < 5050
        ? "sla"
        : t > 5150 && t < 6000
          ? "assign"
          : t > 6500 && t < 7050
            ? "type"
            : t > 7550 && t < 8100
              ? "team"
              : t > 8600 && t < 9150
                ? "fibi"
                : null;

  return (
    <div className="workflow scene-art" aria-hidden="true">
      <header>
        <span>
          Workflows　›　<b>Booking &amp; Triage Flow</b>
        </span>
        <div>
          <i />
          <i />
          <i className="on" />
        </div>
      </header>
      <div className={"workflow-map " + (zoom ? "map-finished" : "")}>
        <svg className="connectors" viewBox="0 0 1920 1150">
          <path d="M324 145 C360 145 350 50 390 50" />
          {t > 3850 && <path d="M650 180 C690 180 685 50 716 50" />}
          {t > 9150 && <path d="M650 216 C690 216 680 320 716 320" />}
          {zoom && (
            <>
              <path d="M650 250 C690 250 675 600 716 600" />
              <path d="M978 420 C1010 420 1010 300 1050 300" />
              <path d="M978 665 C1010 665 1010 610 1050 610" />
              <path d="M978 705 C1020 705 1000 770 1050 770" />
              <path d="M1312 410 C1340 410 1340 270 1375 270" />
            </>
          )}
        </svg>

        <WorkflowNode label="ϟ Trigger event" className="trigger">
          <b>When patient requests a slot</b>
          <p>
            Triggered when a patient picks a doctor time slot on MediConnect
          </p>
          <small>Channels</small>
          <div className="node-pill">▣ Web　✦ AI Triage　✚ Clinic</div>
          <small>Roles</small>
          <div className="node-pill">▣ Patients　♟ Verified Doctors</div>
        </WorkflowNode>

        <WorkflowNode label="Slot collision &amp; mode check" className="branches">
          <div className="add-step">＋ Add check</div>
          <p>Branches</p>
          <div>⚐ Route consultation</div>
          <div className="branch-lines">
            <div className="node-pill">⑆　Online Video　 ▸</div>
            <div className="node-pill">⑆　In-Person　　 ▸</div>
            {zoom ? (
              <div className="node-pill">⑆　Urgent Triage　 ▸</div>
            ) : (
              <div className="node-pill">＋ Add branch</div>
            )}
            <span>else</span>
          </div>
          <i className="add-point">+</i>
        </WorkflowNode>

        {t > 900 && t < 2400 && (
          <div className="branch-popover">
            <small>
              ☰　<b>ALL</b> validation rules pass
            </small>
            <p>
              <span>Slot ·</span> Status <span>is</span> Unbooked
            </p>
            <p>
              <span>Doctor ·</span> Verification <span>equals</span> Approved
            </p>
          </div>
        )}

        {t > 3850 && (
          <WorkflowNode label="Workflow Action" className="action sla-node">
            <div>◷ Lock Slot</div>
            <p>Collision guard</p>
            <div className="node-pill">
              {t > 5050 ? "No Double-Booking　⌄" : "Select guard…　⌄"}
            </div>
            {t > 5050 && <small>MongoDB atomic check</small>}
            {t > 6000 && (
              <div className="assign-step">
                <div>♟ Assign</div>
                <p>Assign to</p>
                <div className="node-pill">
                  {t > 7050 ? "Specialist" : "Doctor"}　⌄
                </div>
                <div className="node-pill">
                  {t > 8100 ? "Cardiology Dept" : "Select dept…"}　⌄
                </div>
              </div>
            )}
            <div className="add-step">＋ Add step</div>
          </WorkflowNode>
        )}

        {t > 9150 && (
          <WorkflowNode label="Workflow Action" className="action free-node">
            <div className="add-step">＋ Add step</div>
            <small>AI pre-screening</small>
            <div className="fibi-takes">
              <Icon name="fibi" size={28} />
              <b>MediConnect AI assists</b>
              <p>
                Collects symptom notes and prepares summary for the doctor.
              </p>
            </div>
            <div className="node-pill">Send to Doctor Queue　↗</div>
          </WorkflowNode>
        )}

        {zoom && (
          <>
            <WorkflowNode label="Workflow Action" className="action pro-node">
              <div className="add-step">＋ Add step</div>
              <p>Patient actions</p>
              <div className="reply-buttons">
                <div>Pay &amp; Confirm　 ›</div>
                <div>Download Receipt　 ›</div>
                <div>Cancel Pending　 ›</div>
                <span>＋ Add action</span>
              </div>
            </WorkflowNode>
            {[
              ["Workflow Action", "Verify Payment Status", 1050, 270],
              ["Workflow Action", "Confirm · Dr. Ahmed", 1050, 588],
              ["Workflow Action", "Generate PDF Receipt", 1050, 748],
              ["Workflow Action", "Update Operator Analytics", 1050, 908],
              ["Workflow Action", "Notify Patient & Clinic", 1375, 244],
              ["Workflow Action", "Ready for Consultation", 1375, 540],
            ].map(([label, txt, left, top]) => (
              <WorkflowNode
                key={txt}
                label={label}
                className="action final-node"
                style={{ left, top }}
              >
                <div>{txt}</div>
                <p>Automated step</p>
              </WorkflowNode>
            ))}
          </>
        )}

        {menu && (
          <div className={"workflow-picker picker-" + menu}>
            <div className="picker-search">
              ⌕　
              {menu === "assign"
                ? "assi"
                : menu === "team"
                  ? "Search departments…"
                  : "Search…"}
            </div>
            {(menu === "sla"
              ? ["No Double-Booking", "Strict Slot Hold", "Instant Confirm"]
              : menu === "type"
                ? ["Doctor", "Specialist"]
                : menu === "team"
                  ? ["Cardiology Dept", "Neurology Dept", "Pediatrics Dept"]
                  : menu === "fibi"
                    ? ["Run AI Triage", "Assign Doctor", "Confirm Slot"]
                    : menu === "assign"
                      ? ["Lock Slot", "Assign", "Notify Clinic"]
                      : [
                          "Run AI Triage",
                          "Lock Slot",
                          "Assign",
                          "Verify Payment",
                          "Send Receipt",
                        ]
            ).map((v, i) => (
              <div
                className={
                  (menu === "action" && i === 1) ||
                  (menu === "assign" && i === 1) ||
                  (i === 0 && menu !== "action" && menu !== "assign")
                    ? "picker-selected"
                    : ""
                }
                key={v}
              >
                ◈　{v}
              </div>
            ))}
          </div>
        )}

        {t > 150 && t < 9800 && (
          <span
            className="demo-cursor"
            style={{
              left:
                t < 2500
                  ? 480
                  : t < 3850
                    ? 730
                    : t < 6000
                      ? 840
                      : t < 8100
                        ? 890
                        : 640,
              top:
                t < 2500
                  ? 177
                  : t < 3850
                    ? 210
                    : t < 6000
                      ? 245
                      : t < 8100
                        ? 300
                        : 210,
            }}
          >
            <Cursor />
          </span>
        )}
      </div>
    </div>
  );
}

const hcGroups = [
  [
    "ϟ",
    "Booking a specialist",
    "Search verified doctors, inspect slots, and book your visit.",
    "6 guides",
  ],
  [
    "◈",
    "Doctor verification",
    "Medical license checks, badges, and clinic onboarding.",
    "8 guides",
  ],
  [
    "♧",
    "Payments & receipts",
    "Secure Stripe checkout, refunds, and PDF invoices.",
    "9 guides",
  ],
  [
    "♜",
    "AI Health Triage",
    "Get department recommendations before booking a slot.",
    "5 guides",
  ],
];

const answer =
  "Search for a verified specialist by department or city, pick an open In-Person or Online time slot, and complete payment to confirm your booking.";

export function HelpCenter({ time }) {
  const t = Math.min(time, 14100);
  const search = t > 1340 && t < 9390;
  const ai = t > 4640;
  const query = "How do I book an online specialist?".slice(
    0,
    Math.max(0, (t - 1700) / 43)
  );

  return (
    <div className="helpcenter scene-art" aria-hidden="true">
      <div className={search ? "hc-page blurred" : "hc-page"}>
        <header>
          <span className="acme-logo">✚</span>
          <b>MediConnect</b>
          <span className="hc-divider" />
          <span>Specialists</span>
          <span>Departments</span>
          <span>AI Triage</span>
          <b className="hc-nav-active">Help Center</b>
          <span className="hc-nav-right">
            <Icon name="search" size={14} />　☾　　Sign in <b>Register</b>
          </span>
        </header>
        <div className="hc-subnav">
          <b>◧ Patient Guides</b>
          <span>⌘ Clinic Docs</span>
        </div>
        <aside>
          {hcGroups.map((g, i) => (
            <div key={g[1]}>
              <h4>
                {g[0]}　{g[1]}
              </h4>
              {[
                ["Find a doctor", "Slot collision protection", "Video visits"],
                ["Submit license", "Admin approval", "Verified badge　 ›"],
                ["Stripe checkout", "Cancel pending slot", "PDF invoices　 ›"],
                ["Symptom check", "Department match", "Medical disclaimer"],
              ][i].map((s) => (
                <p key={s}>{s}</p>
              ))}
            </div>
          ))}
        </aside>
        <div className="hc-content">
          <h2>How can we help you?</h2>
          <p>
            Ask MediConnect AI or search our guides for booking and care help.
          </p>
          <div className="hc-search">
            <Icon name="search" /> Search... <span>✦ Ask AI</span>
          </div>
          <div className="hc-grid">
            {hcGroups.map((g) => (
              <div key={g[1]}>
                <b>
                  {g[0]}　{g[1]}
                </b>
                <p>{g[2]}</p>
                <small>{g[3]}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      {search && (
        <div className="hc-search-shade">
          <div className="hc-search-dialog">
            <div className="hc-dialog-input">
              <Icon name="search" size={14} />
              {ai ? (
                <span>Search or ask MediConnect AI…</span>
              ) : (
                query || <span>Search or ask MediConnect AI…</span>
              )}
              <i />
            </div>
            {ai ? (
              <div className="hc-ai">
                <h3>
                  <span className={t < 7800 ? "spin" : ""}>✦</span> How do I book
                  an online specialist?
                </h3>
                <small>
                  {t < 7800
                    ? "Found 2 care guides, writing answer…"
                    : "Answered from 2 guides"}
                </small>
                <p>{answer.slice(0, Math.max(0, (t - 5900) / 13))}</p>
                {t > 6800 && (
                  <p>
                    Open <u>Find Specialists</u>, select an <b>Online</b> slot,
                    and manage your visit from <b>Patient Dashboard</b>.
                  </p>
                )}
                {t > 7800 && (
                  <div className="hc-ai-sources">
                    <small>Sources</small>
                    <div>
                      ▣ Booking an Online Consultation <span>Patient guides</span>
                    </div>
                    <div>
                      <mark>GUIDE</mark> Slot Collision &amp; Payment Protection
                    </div>
                  </div>
                )}
                <footer>‹ Back to results</footer>
              </div>
            ) : (
              <div className="hc-results">
                <div className="hc-result ask">
                  ✦　Ask MediConnect AI <span>⌥↵</span>
                </div>
                <small>Guides　{query.length > 10 ? "2" : ""}</small>
                <div className="hc-result">
                  ▣　
                  <span className="result-blue">
                    Booking an Online Consultation
                    <small>Patient guides</small>
                  </span>
                </div>
                <div className="hc-result">
                  ▣　
                  <span className="result-blue">
                    Rescheduling or Cancelling a Slot
                    <small>Booking &amp; appointments</small>
                  </span>
                </div>
                <small>Payments　1</small>
                <div className="hc-result">
                  <mark>INFO</mark>　
                  <span>
                    Downloadable Consultation Receipts
                    <small>/dashboard/patient</small>
                  </span>
                </div>
                <footer>
                  ↵ open　　⌥↵ ask AI <span>esc</span>
                </footer>
              </div>
            )}
          </div>
        </div>
      )}

      {!search && t > 9390 && (
        <div className="hc-article">
          <small>Patient guides　›　Booking an Online Consultation</small>
          <h2>Booking an Online Consultation</h2>
          <p>
            Every specialist slot on MediConnect is protected against
            double-booking.
          </p>
          <h3>Confirming your visit</h3>
          <p>
            Select an available Online slot and complete payment to receive your
            consultation link and receipt.
          </p>
          <div className="article-code">POST　/api/v1/appointments</div>
        </div>
      )}

      {t > 250 && (
        <span
          className="hc-demo-cursor"
          style={{
            left:
              t < 1000
                ? 505
                : t < 3900
                  ? 690
                  : t < 4900
                    ? 365
                    : t < 8200
                      ? 880
                      : t < 9390
                        ? 390
                        : 975,
            top:
              t < 1000
                ? 300
                : t < 3900
                  ? 250
                  : t < 4900
                    ? 110
                    : t < 8200
                      ? 470
                      : t < 9390
                        ? 310
                        : 420,
          }}
        >
          <Cursor />
        </span>
      )}
    </div>
  );
}

function Cursor() {
  return (
    <svg viewBox="0 0 24 28" width="18" height="21">
      <path
        d="M3 2v21l5.5-6 4.6 9 4-2-4.7-9H21Z"
        fill="#111"
        stroke="white"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
