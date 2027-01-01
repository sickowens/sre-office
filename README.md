# SRE Office

A static site built with HTML, CSS and JavaScript.

## Preview locally

Run `python3 -m http.server 8000` from the repository root and open
http://localhost:8000. Press Ctrl+C to stop the server.

## Edit company information

Edit the company information table in `index.html`. The last-updated row is
maintained manually. The world clocks use local time in each city and account for
daylight saving time.

## Connect Klaviyo

Set `data-company-id` to your Klaviyo public Site ID and `data-list-id` to the
target list ID on the newsletter form in `index.html`. The panel is enabled
when both values are present. The list's opt-in setting determines whether
Klaviyo sends a confirmation email.

On the first visit the panel opens automatically. It waits seven days before
opening automatically again, measured from its most recent automatic display
or dismissal. Visitors can reopen it with the signup button. After Klaviyo
accepts the request, the prompt stays hidden on future visits in that browser.
These preferences use local storage.

Test with an email you control and verify the subscription in the target list
before deploying.
