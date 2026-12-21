(function () {
  var mc = navigator.modelContext;
  if (!mc || !mc.registerTool) return;
  var ok = function (t) { return { content: [{ type: "text", text: t }] }; };
  var llms;
  var load = function () {
    return llms || (llms = fetch("/llms.txt").then(function (r) { return r.text(); }));
  };
  var tools = [
    {
      name: "search_courses",
      description: "Search Global School of Aviation courses and centres by keyword (e.g. 'cabin crew', 'airport management', 'Pune'). Returns matching lines with links.",
      inputSchema: { type: "object", properties: { query: { type: "string", description: "Keyword to look for" } }, required: ["query"] },
      execute: function (a) {
        var q = String(a.query || "").toLowerCase();
        return load().then(function (t) {
          var m = t.split("\n").filter(function (l) { return l.indexOf("- [") === 0 && l.toLowerCase().indexOf(q) > -1; });
          return ok(m.length ? m.join("\n") : "No matches. See https://globalschoolofaviation.in/llms.txt");
        });
      }
    },
    {
      name: "get_admissions_contact",
      description: "Get admissions phone numbers, emails, centre addresses and opening hours.",
      inputSchema: { type: "object", properties: {} },
      execute: function () {
        return load().then(function (t) { return ok(t.split("## Courses")[0]); });
      }
    },
    {
      name: "open_page",
      description: "Navigate the browser to a page of this site.",
      inputSchema: { type: "object", properties: { path: { type: "string", description: "Site path, e.g. /contact/ or /courses/" } }, required: ["path"] },
      execute: function (a) {
        var p = String(a.path || "/");
        if (p.charAt(0) !== "/" || p.indexOf("//") === 0) return ok("Path must start with a single /");
        location.href = p;
        return ok("Navigating to " + p);
      }
    }
  ];
  tools.forEach(function (t) { try { mc.registerTool(t); } catch (e) {} });
})();
