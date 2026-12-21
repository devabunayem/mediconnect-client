"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/context/AuthContext";
import Background from "./Background";
import { Agent, Desk, HelpCenter, Icon } from "./Scenes";

const products = [
  {
    name: "Care Desk",
    icon: "desk",
    path: "/dashboard/patient",
    text: "Manage consultations, digital prescriptions, and patient follow-ups in one unified care inbox.",
    duration: 26330,
  },
  {
    name: "MediConnect AI",
    icon: "fibi",
    path: "/ai-assistant",
    text: "Analyze patient symptoms, recommend the right department, and match verified specialists 24/7.",
    duration: 27194,
  },
  {
    name: "Help Center",
    icon: "book",
    path: "/contact",
    text: "Browse patient guides, clinic onboarding docs, and instant AI answers for telehealth care.",
    duration: 14100,
  },
];

const menus = {
  Platform: [
    {
      heading: "CORE CARE",
      items: [
        ["Specialist Booking", "Book verified doctors & clinics", "/doctors", "desk"],
        ["AI Health Assistant", "Symptom triage & department guidance", "/ai-assistant", "fibi"],
        ["Clinics & Departments", "Explore medical specialties", "/#departments", "book"],
        ["Video Telehealth", "Secure online consultations", "/doctors", "plus"],
      ],
    },
    {
      heading: "PORTALS",
      items: [
        ["Patient Dashboard", "", "/dashboard/patient", "sidebar"],
        ["Doctor / Clinic Portal", "", "/dashboard/operator", "flow"],
        ["Admin Governance", "", "/dashboard/admin", "plus"],
        ["My Profile", "", "/profile", "plus"],
      ],
    },
    {
      heading: "TRUST & BILLING",
      items: [
        ["Verified Credentials", "", "/about", "plus"],
        ["Secure Payments", "", "/dashboard/patient", "plus"],
      ],
    },
  ],
  "For Care": [
    {
      heading: "BY ROLE",
      items: [
        ["For Patients", "Instant slot booking & prescriptions", "/doctors", "plus"],
        ["For Doctors & Clinics", "Manage schedules, queue & earnings", "/register", "plus"],
      ],
    },
    {
      heading: "SPECIALTIES",
      items: [
        ["Cardiology", "", "/doctors?department=Cardiology", "plus"],
        ["Neurology", "", "/doctors?department=Neurology", "plus"],
        ["Pediatrics", "", "/doctors?department=Pediatrics", "plus"],
      ],
    },
  ],
  Resources: [
    {
      heading: "LEARN",
      items: [
        ["How MediConnect Works", "4-step booking & care flow", "/#how-it-works", "book"],
        ["AI Health Guidance", "Triage & specialist matching", "/ai-assistant", "fibi"],
        ["Medical Specialties", "Browse all departments", "/#departments", "plus"],
      ],
    },
    {
      heading: "COMPANY",
      items: [
        ["About MediConnect", "", "/about", "plus"],
        ["Contact & Support", "", "/contact", "plus"],
        ["Emergency Helpline", "", "/contact", "plus"],
      ],
    },
    {
      heading: "DISCOVER",
      items: [
        ["Verified Doctors", "", "/doctors", "plus"],
        ["Patient Reviews", "", "/#departments", "plus"],
      ],
    },
  ],
};

const url = (path) =>
  path.startsWith("http") || path.startsWith("/") ? path : "https://www.featurebase.app" + path;

function MediConnectWhiteLogo() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M12.5 4C12.5 2.89543 13.3954 2 14.5 2H17.5C18.6046 2 19.5 2.89543 19.5 4V12.5H28C29.1046 12.5 30 13.3954 30 14.5V17.5C30 18.6046 29.1046 19.5 28 19.5H19.5V28C19.5 29.1046 18.6046 30 17.5 30H14.5C13.3954 30 12.5 29.1046 12.5 28V19.5H4C2.89543 19.5 2 18.6046 2 17.5V14.5C2 13.3954 2.89543 12.5 4 12.5H12.5V4Z"
        fill="#FFFFFF"
      />
      <circle cx="16" cy="16" r="2.6" fill="#1256D8" />
      <circle cx="16" cy="7.5" r="1.4" fill="#1256D8" />
      <circle cx="16" cy="24.5" r="1.4" fill="#1256D8" />
      <circle cx="7.5" cy="16" r="1.4" fill="#1256D8" />
      <circle cx="24.5" cy="16" r="1.4" fill="#1256D8" />
      <path
        d="M16 9V13.4M16 18.6V23M9 16H13.4M18.6 16H23"
        stroke="#1256D8"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const close = useRef();

  useEffect(() => {
    function key(e) {
      if (e.key === "Escape") {
        setOpen(null);
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    }
    function scroll() {
      setScrolled(scrollY > 24);
      setOpen(null);
      setUserMenuOpen(false);
    }
    addEventListener("keydown", key);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("scroll", scroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const dropdownClass =
    open === "For Care" ? "nav-solutions" : open ? "nav-" + open.toLowerCase() : "";

  return (
    <header
      className={"site-header " + (scrolled ? "scrolled" : "")}
      onMouseLeave={() => {
        close.current = setTimeout(() => setOpen(null), 140);
      }}
      onMouseEnter={() => clearTimeout(close.current)}
    >
      <div className="nav-inner">
        <Link className="brand" href="/" aria-label="MediConnect home">
          <MediConnectWhiteLogo />
          <b>MediConnect</b>
        </Link>

        <nav aria-label="Main">
          <div className="nav-links">
            {Object.keys(menus).map((name) => (
              <button
                key={name}
                onMouseEnter={() => setOpen(name)}
                onFocus={() => setOpen(name)}
                onClick={() => setOpen(open === name ? null : name)}
                aria-expanded={open === name}
              >
                {name}
                <Icon name="chevron" size={13} />
              </button>
            ))}
            <Link href="/doctors" onMouseEnter={() => setOpen(null)}>
              Specialists
            </Link>
            <Link href="/contact" onMouseEnter={() => setOpen(null)}>
              Contact
            </Link>
          </div>

          {open && (
            <div className={"nav-dropdown " + dropdownClass}>
              <div className="menu-cols">
                {menus[open].map((col) => (
                  <div className="menu-col" key={col.heading}>
                    <small>{col.heading}</small>
                    {col.items.map(([name, text, path, icon]) => (
                      <Link key={name} href={path} onClick={() => setOpen(null)}>
                        <Icon name={icon} />
                        <span>
                          <b>{name}</b>
                          {text && <p>{text}</p>}
                        </span>
                      </Link>
                    ))}
                  </div>
                ))}
                {open !== "Resources" && (
                  <Link
                    className="menu-feature"
                    href={open === "Platform" ? "/doctors" : "/ai-assistant"}
                    onClick={() => setOpen(null)}
                  >
                    <div className="feature-art">
                      <span>✦</span>
                    </div>
                    <small>{open === "Platform" ? "LIVE CARE" : "AI TRIAGE"}</small>
                    <b>
                      {open === "Platform"
                        ? "Find a Verified Specialist →"
                        : "Try AI Health Assistant →"}
                    </b>
                    {open === "Platform" && (
                      <p>
                        Browse verified doctors, inspect open consultation slots, and book
                        instantly.
                      </p>
                    )}
                  </Link>
                )}
              </div>
            </div>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <div className="user-menu-wrap">
              <button
                type="button"
                className="pill glass user-trigger"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
              >
                <span className="user-avatar overflow-hidden">
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "9999px",
                        display: "block",
                      }}
                    />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </span>
                <span className="user-name">{user.name}</span>
                <span className="user-role-badge">{user.role}</span>
                <Icon name="chevron" size={13} />
              </button>
              {userMenuOpen && (
                <div className="user-dropdown">
                  <Link
                    href={`/dashboard/${user.role}`}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href={`/dashboard/${user.role}`}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    {user.role === "operator"
                      ? "Schedule Queue"
                      : "My Appointments"}
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Profile Settings
                  </Link>
                  <hr />
                  <button
                    type="button"
                    className="user-logout"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link className="pill glass" href="/login">
                Log in
              </Link>
              <Link className="pill white" href="/register">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Premium Mobile Hamburger Button */}
        <button
          type="button"
          className="hero-burger"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span className={"burger-lines " + (mobileOpen ? "open" : "")}>
            <span />
            <span />
          </span>
        </button>
      </div>

      {/* Premium Mobile Slide-Over Drawer (portaled to body to escape header transform) */}
      {mobileOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="hero-and-product-preview-root">
            <div
              className="hero-mobile-overlay"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
            >
          <div
            className="hero-mobile-backdrop"
            onClick={() => setMobileOpen(false)}
          />
          <div className="hero-mobile-shell">
            <div className="hero-mobile-card">
              <div className="hero-mobile-head">
                <Link
                  href="/"
                  className="hero-mobile-brand"
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="hero-mobile-logo">
                    <MediConnectWhiteLogo />
                  </span>
                  <span>MediConnect</span>
                </Link>
                <button
                  type="button"
                  className="hero-mobile-close"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                >
                  ✕
                </button>
              </div>

              <div className="hero-mobile-links">
                <Link href="/doctors" onClick={() => setMobileOpen(false)}>
                  <span>Find Specialists</span>
                  <span className="arr">→</span>
                </Link>
                <Link href="/ai-assistant" onClick={() => setMobileOpen(false)}>
                  <span>AI Health Assistant</span>
                  <span className="arr">→</span>
                </Link>
                <Link href="/#departments" onClick={() => setMobileOpen(false)}>
                  <span>Medical Specialties</span>
                  <span className="arr">→</span>
                </Link>
                <Link href="/about" onClick={() => setMobileOpen(false)}>
                  <span>About MediConnect</span>
                  <span className="arr">→</span>
                </Link>
                <Link href="/contact" onClick={() => setMobileOpen(false)}>
                  <span>Contact &amp; Support</span>
                  <span className="arr">→</span>
                </Link>
                <Link href="/emergency" onClick={() => setMobileOpen(false)}>
                  <span>Emergency Care</span>
                  <span className="arr">999</span>
                </Link>
              </div>

              <div className="hero-mobile-foot">
                {user ? (
                  <>
                    <div className="hero-mobile-user">
                      <span className="hero-mobile-avatar overflow-hidden">
                        {user.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt={user.name}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              borderRadius: "9999px",
                              display: "block",
                            }}
                          />
                        ) : (
                          user.name.charAt(0).toUpperCase()
                        )}
                      </span>
                      <div>
                        <b>{user.name}</b>
                        <small>{user.role} account</small>
                      </div>
                    </div>
                    <div className="hero-mobile-ctas">
                      <Link
                        href={`/dashboard/${user.role}`}
                        className="mob-btn dark"
                        onClick={() => setMobileOpen(false)}
                      >
                        Dashboard
                      </Link>
                      <button
                        type="button"
                        className="mob-btn light"
                        onClick={() => {
                          setMobileOpen(false);
                          logout();
                        }}
                      >
                        Log out
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="hero-mobile-ctas">
                    <Link
                      href="/login"
                      className="mob-btn light"
                      onClick={() => setMobileOpen(false)}
                    >
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      className="mob-btn cobalt"
                      onClick={() => setMobileOpen(false)}
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}

function Cookies() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem("cookie-choice");
    } catch {
      return true;
    }
  });
  function dismiss() {
    setShow(false);
    try {
      sessionStorage.setItem("cookie-choice", "chosen");
    } catch {}
  }
  return (
    show && (
      <div className="cookies" role="dialog" aria-label="Cookie preferences">
        <b>Choose your cookies</b>
        <p>
          Cookies help this site work and improve your experience.{" "}
          <Link href="/about">Privacy Policy</Link>
        </p>
        <button onClick={dismiss}>Accept all</button>
        <button onClick={dismiss}>Reject non-essential cookies</button>
      </div>
    )
  );
}

function Messenger() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("Home");
  const [message, setMessage] = useState(false);
  return (
    <>
      <button
        className="messenger-launch"
        aria-label={open ? "Close messenger" : "Open messenger"}
        onClick={() => setOpen(!open)}
      >
        {open ? (
          <span>⌄</span>
        ) : (
          <svg viewBox="0 0 40 40">
            <path
              d="M31 8a15 15 0 1 0 3 22l1 6-7-2a15 15 0 0 0 3-26"
              fill="white"
            />
            <path
              d="M28 12c-9-5-19 5-13 14m1 1c7 5 16-1 15-9"
              fill="none"
              stroke="#4657ff"
              strokeWidth="1.5"
            />
            <path d="m13 23 3 5 5-2" fill="none" stroke="#4657ff" />
          </svg>
        )}
      </button>
      {open && (
        <div className="messenger">
          <div className="messenger-body">
            {tab === "Home" ? (
              <>
                <div className="messenger-hero">
                  <span className="logo-tile">
                    <Icon name="logo" />
                  </span>
                  <h2>
                    Hey there! 👋
                    <br />
                    How can we help?
                  </h2>
                </div>
                <button
                  className="messenger-item"
                  onClick={() => {
                    setTab("Messages");
                    setMessage(true);
                  }}
                >
                  Send us a message <span>➤</span>
                </button>
                <div className="messenger-card">
                  <p>Care Support</p>
                  <button
                    onClick={() => {
                      setTab("Messages");
                      setMessage(true);
                    }}
                  >
                    🩺 Specialist Booking Help ›
                  </button>
                </div>
                <div className="messenger-card">
                  <p>Quick Links</p>
                  <Link href="/doctors">Find Verified Specialists ↗</Link>
                  <Link href="/ai-assistant">AI Health Assistant ↗</Link>
                  <Link href="/contact">Contact Care Desk ↗</Link>
                </div>
              </>
            ) : tab === "Messages" ? (
              <>
                <h2>Messages</h2>
                {message ? (
                  <>
                    <div className="messenger-card">
                      <b>Hi! How can we help you?</b>
                      <p>This editable preview keeps conversations local.</p>
                    </div>
                    <textarea placeholder="Type your message…" />
                    <button className="local-send" onClick={() => setMessage(false)}>
                      Save draft
                    </button>
                  </>
                ) : (
                  <>
                    <p>Your conversations will appear here.</p>
                    <button className="local-send" onClick={() => setMessage(true)}>
                      Send us a message
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <h2>{tab}</h2>
                {tab === "Help" ? (
                  <>
                    <input placeholder="Search for articles…" />
                    <Link className="messenger-item" href="/doctors">
                      Browse Specialists ↗
                    </Link>
                    <Link className="messenger-item" href="/about">
                      About MediConnect ↗
                    </Link>
                  </>
                ) : (
                  <div className="messenger-card">
                    <h3>MediConnect Care Updates</h3>
                    <p>Verified specialists &amp; instant telehealth booking.</p>
                    <Link href="/doctors">Explore specialists ↗</Link>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="messenger-tabs">
            {["Home", "Messages", "Help", "Updates"].map((s, i) => (
              <button
                key={s}
                className={s === tab ? "selected" : ""}
                onClick={() => setTab(s)}
              >
                <span>{["⌂", "▢", "▣", "♧"][i]}</span>
                {s}
              </button>
            ))}
          </div>
          <div className="powered">
            Powered by <b>MediConnect</b>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [active, setActive] = useState(0);
  const [replay, setReplay] = useState(0);
  const [auto, setAuto] = useState(true);
  const [time, setTime] = useState(0);
  const [highlightStyle, setHighlightStyle] = useState({ left: 0, width: 120 });
  const [stageScale, setStageScale] = useState(1);
  const start = useRef(performance.now());
  const stage = useRef();
  const visible = useRef(true);
  const tabs = useRef([]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setStageScale(Math.min(1, w / 1040));
      }
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = tabs.current[active];
    if (el) {
      setHighlightStyle({ left: el.offsetLeft, width: el.offsetWidth });
    }
  }, [active]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => (visible.current = e.isIntersecting),
      { threshold: 0.3 }
    );
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    start.current = performance.now();
    setTime(0);
    const id = setInterval(() => {
      if (!visible.current) return;
      const elapsed = performance.now() - start.current;
      const duration = products[active].duration;
      if (auto && elapsed >= duration) {
        setActive((a) => (a + 1) % products.length);
        setReplay((r) => r + 1);
      } else setTime(elapsed % (duration + 3450));
    }, 60);
    return () => clearInterval(id);
  }, [active, replay, auto]);

  function choose(i, focus = false) {
    setAuto(false);
    setActive(i);
    setReplay((r) => r + 1);
    if (focus) tabs.current[i]?.focus();
  }

  function key(e) {
    const len = products.length;
    const i =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (active + 1) % len
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (active + len - 1) % len
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? len - 1
              : -1;
    if (i >= 0) {
      e.preventDefault();
      choose(i, true);
    }
  }

  const p = products[active];

  function handleHeroSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (locationQuery.trim()) params.set("location", locationQuery.trim());
    router.push(`/doctors?${params.toString()}`);
  }

  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <Background />
        <Header />
        <div className="hero-copy">
          <h1 id="hero-title">
            Telehealth care across every specialty,{" "}
            <br />
            <span>built for modern clinics &amp; patients</span>
          </h1>
          <p>
            The complete care booking suite for patients, doctors, and AI. Find
            <br className="desktop-break" /> verified specialists, prevent
            double-bookings, and get instant AI triage.
          </p>
          <div className="hero-actions">
            <Link className="pill white" href="/doctors">
              Book a Specialist
            </Link>
            <Link className="pill glass" href="/ai-assistant">
              Try AI Assistant
            </Link>
          </div>
          <form className="hero-search" onSubmit={handleHeroSearch}>
            <div className="hero-search-main">
              <Icon name="search" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Specialty, doctor, or symptom..."
                aria-label="Search specialty or doctor"
              />
            </div>
            <span className="hero-search-sep" aria-hidden="true" />
            <input
              type="text"
              className="hero-search-city"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="City"
              aria-label="City"
            />
            <button type="submit" className="pill white">
              Search
            </button>
          </form>
        </div>
        <div className="product-preview">
          <div
            className="product-tabs"
            role="tablist"
            aria-label="Products"
            onKeyDown={key}
          >
            <div
              className="tab-highlight"
              style={highlightStyle}
            />
            {products.map((prod, i) => (
              <button
                key={prod.name}
                ref={(e) => (tabs.current[i] = e)}
                role="tab"
                id={"product-tab-" + i}
                aria-selected={active === i}
                aria-controls={"product-panel-" + i}
                tabIndex={active === i ? 0 : -1}
                onClick={() => choose(i)}
              >
                <Icon name={prod.icon} size={15} />
                {prod.name}
              </button>
            ))}
          </div>
          <div
            ref={stage}
            className="preview-stage"
            style={{
              height: `${Math.round(600 * stageScale)}px`,
              "--preview-scale": stageScale,
            }}
          >
            <div
              className="scene"
              key={active + "-" + replay}
              role="tabpanel"
              id={"product-panel-" + active}
              aria-labelledby={"product-tab-" + active}
            >
              <div
                className="scene-scale-wrap"
                style={{
                  width: 1040,
                  height: 600,
                  transform: `scale(${stageScale})`,
                  transformOrigin: "top left",
                }}
              >
                {active === 0 ? (
                  <Desk time={time} />
                ) : active === 1 ? (
                  <Agent time={time} />
                ) : (
                  <HelpCenter time={time} />
                )}
              </div>
            </div>
          </div>
          <div className="preview-caption">
            <span className="caption-icon">
              <Icon name={p.icon} size={18} />
            </span>
            <div>
              <b>{p.name}</b>
              <p>{p.text}</p>
            </div>
            <Link href={url(p.path)}>Learn more</Link>
          </div>
        </div>
      </section>
      <Cookies />
      <Messenger />
    </main>
  );
}
