// Live clocks: IANA time zones account for daylight saving automatically.
const clocks = [...document.querySelectorAll("[data-timezone]")].map(element => ({
  element,
  formatter: new Intl.DateTimeFormat("en-GB", {
    timeZone: element.dataset.timezone,
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  })
}));
function tick() {
  const now = new Date();
  clocks.forEach(({element, formatter}) => {
    element.textContent = formatter.format(now);
  });
}
tick();
setInterval(tick, 1000);

function initNewsletter() {
  const form = document.getElementById("newsletter-form");
  const {companyId, listId} = form.dataset;
  if (!companyId || !listId) return;

  const panel = document.getElementById("newsletter");
  const openButton = document.getElementById("newsletter-open");
  const closeButton = document.getElementById("newsletter-close");
  const status = document.getElementById("newsletter-status");
  const email = document.getElementById("newsletter-email");
  const submit = form.querySelector('[type="submit"]');
  const storageKey = `sre-newsletter:${companyId}:${listId}`;
  const cooldown = 7 * 24 * 60 * 60 * 1000;
  let preference = {};

  try {
    preference = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    // The form remains usable when browser storage is unavailable.
  }

  function savePreference(value) {
    preference = value;
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Keep the preference in memory for the current page.
    }
  }

  function setOpen(open) {
    panel.hidden = !open;
    openButton.hidden = open || Boolean(preference.submitted);
    openButton.setAttribute("aria-expanded", String(open));
  }

  function closePanel() {
    const restoreFocus = panel.contains(document.activeElement);
    if (!preference.submitted) savePreference({nextShow: Date.now() + cooldown});
    setOpen(false);
    if (restoreFocus) {
      if (openButton.hidden) {
        const main = document.querySelector("main");
        main.tabIndex = -1;
        main.focus();
      } else {
        openButton.focus();
      }
    }
  }

  openButton.addEventListener("click", () => {
    setOpen(true);
    email.focus();
  });
  closeButton.addEventListener("click", closePanel);
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape") closePanel();
  });

  if (!preference.submitted && !(preference.nextShow > Date.now())) {
    savePreference({nextShow: Date.now() + cooldown});
    setOpen(true);
  } else {
    setOpen(false);
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled || preference.submitted) return;

    submit.disabled = true;
    status.textContent = "Submitting…";

    try {
      const endpoint = new URL("https://a.klaviyo.com/client/subscriptions");
      endpoint.searchParams.set("company_id", companyId);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/vnd.api+json",
          revision: "2026-10-15"
        },
        body: JSON.stringify({
          data: {
            type: "subscription",
            attributes: {
              custom_source: "SRE Office website",
              profile: {
                data: {type: "profile", attributes: {email: email.value.trim()}}
              }
            },
            relationships: {
              list: {data: {type: "list", id: listId}}
            }
          }
        }),
        signal: AbortSignal.timeout(15000)
      });

      if (!response.ok) throw new Error("Klaviyo rejected the signup");
      savePreference({submitted: true});
      form.reset();
      if (form.contains(document.activeElement)) closeButton.focus();
      form.hidden = true;
      if (panel.hidden) setOpen(false);
      status.textContent = "Thanks for signing up. If confirmation is required, check your inbox.";
    } catch {
      status.textContent = "We couldn’t submit your email. Please try again.";
    } finally {
      submit.disabled = false;
    }
  });
}

initNewsletter();
