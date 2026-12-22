---
layout: page
title: Today
permalink: /today/
description: Check the diary.
ogimage: berens_co_today.jpg
---
<div id="date-override-banner"></div>

<table class="schedule-table">
  <thead>
    <tr>
      <th style="width: 40px">Time</th>
      <th>Task</th>
    </tr>
  </thead>
  <tbody id="schedule-body">
    <tr>
      <td colspan="2">Loading...</td>
    </tr>
  </tbody>
</table>

<style>
.schedule-table {
  width: 100%;
  border-collapse: collapse;
  margin: 1em 0;
}
.schedule-table th,
.schedule-table td {
  padding: 8px;
  border-top: 1px solid var(--table-border);
  border-bottom: 1px solid var(--table-border);
  border-right: none;
  border-left: none;
  text-align: left;
}
.schedule-table th {
  background-color: var(--table-header-bg);
}
.schedule-table th:first-child,
.schedule-table td:first-child {
  text-align: center;
  border-left: 4px solid transparent;
}
.current-time-row {
  background-color: var(--table-current-row-bg);
}
.current-time-row td:first-child {
  border-left: 4px solid var(--table-accent-border);
}
.schedule-table input:not([type="checkbox"]) {
    line-height: 1.2em;
}
.schedule-table input:not([type="checkbox"]):focus {
    outline: none;
    border-color: var(--focus-border);
    box-shadow: 0 0 0 0.5px var(--focus-shadow);
}
.date-override-banner {
  padding: 8px;
  margin: 1em 0;
  border-left: 4px solid var(--table-accent-border);
  background-color: var(--table-current-row-bg);
}
</style>

<script src="/assets/js/date_calculator.js"></script>
<script>
// ?date=YYYY-MM-DD (optionally &time=HH:MM) previews any past or future day.
// The value is read as Pacific wall-clock time, which is what the page shows.
const dateOverride = (function() {
  const params = new URLSearchParams(window.location.search);
  const dateParam = params.get('date');
  if (!dateParam) return null;

  const dateMatch = dateParam.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dateMatch) return null;

  const timeMatch = (params.get('time') || '09:00').match(/^(\d{1,2}):(\d{2})$/);
  if (!timeMatch) return null;

  return new Date(
    Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]),
    Number(timeMatch[1]), Number(timeMatch[2])
  );
})();

document.addEventListener('DOMContentLoaded', function() {
  const siteData = {{ site.data | jsonify }};

  function getTimeZoneAbbreviation() {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZoneName: 'short',
      timeZone: 'America/Los_Angeles'
    });
    const parts = formatter.formatToParts(dateOverride || new Date());
    return parts.find(part => part.type === 'timeZoneName').value;
  }
  
  function getPacificTime() {
    if (dateOverride) {
      return dateOverride.toLocaleString("en-US");
    }
    return new Date().toLocaleString("en-US", {timeZone: "America/Los_Angeles"});
  }
  
  function isCurrentTimeSlot(taskTime, nextTaskTime) {
    const now = new Date(getPacificTime());
    const currentHourMinute = now.getHours() * 60 + now.getMinutes();
    
    const [taskHours, taskMinutes] = taskTime.split(':').map(Number);
    const taskTotalMinutes = taskHours * 60 + taskMinutes;
    
    let nextTaskTotalMinutes = 24 * 60; // Default to end of day
    if (nextTaskTime) {
      const [nextHours, nextMinutes] = nextTaskTime.split(':').map(Number);
      nextTaskTotalMinutes = nextHours * 60 + nextMinutes;
    }
    
    return currentHourMinute >= taskTotalMinutes && currentHourMinute < nextTaskTotalMinutes;
  }
  
  function calculateRelativeDates(year) {
    // Process relative date rules if they exist
    if (!siteData.relative_dates) {
      return {};
    }
    
    const relativeDatesMap = {};
    
    siteData.relative_dates.forEach(item => {
      if (item.rule && item.event) {
        const calculatedDate = calculateDateFromRule(item.rule, year);
        if (calculatedDate) {
          const dateKey = formatDateMMDD(calculatedDate);
          relativeDatesMap[dateKey] = item.event;
        }
      }
    });
    
    return relativeDatesMap;
  }
  
  function updateTimeElements() {
    const pacificTime = new Date(getPacificTime());
    const timeZoneAbbr = getTimeZoneAbbreviation();
    const currentDate = pacificTime.toLocaleString('en-US', { month: '2-digit', day: '2-digit' }).replace('/', '-');
    const currentDay = pacificTime.toLocaleString('en-US', { weekday: 'long' }).toLowerCase();
    const currentYear = pacificTime.getFullYear();
    
    // Calculate relative dates for current year
    const relativeDates = calculateRelativeDates(currentYear);

    const scheduleBody = document.getElementById('schedule-body');
    scheduleBody.innerHTML = '';
    
    // Update the table header to show just the time zone
    const timeHeader = document.querySelector('.schedule-table th');
    if (timeHeader) {
      timeHeader.textContent = timeZoneAbbr;
    }

    // The heading is the day in view, faked or not.
    const heading = document.querySelector('h1');
    if (heading) {
      heading.textContent = pacificTime.toLocaleString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric'
      });
    }
    
    const todaysTasks = siteData.quotidie[currentDay];
    
    if (todaysTasks) {
      const sortedTasks = todaysTasks.sort((a, b) => {
        const timeA = a.time || '23:59';
        const timeB = b.time || '23:59';
        return timeA.localeCompare(timeB);
      });
      
      sortedTasks.forEach((taskObj, index) => {
        const row = document.createElement('tr');
        let taskHtml = taskObj.task;
        
        if (taskObj.time && isCurrentTimeSlot(taskObj.time, sortedTasks[index + 1]?.time)) {
          row.classList.add('current-time-row');
        }
        
        if (taskHtml.includes('READINGS')) {
          const usccbDate = pacificTime.toLocaleString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' }).replace(/\//g, '');
          const usccbLink = `https://bible.usccb.org/bible/readings/${usccbDate}.cfm`;
          taskHtml = taskHtml.replace('READINGS', `<a href="${usccbLink}" target="_blank">readings</a>`);
        }
        
        row.innerHTML = `
          <td>${taskObj.time || ''}</td>
          <td>${taskHtml}</td>
        `;
        scheduleBody.appendChild(row);
      });
    }

    const eventContainer = document.getElementById('event-container');
    
    // Check for relative date events first (they take priority)
    const relativeEvent = relativeDates[currentDate];
    
    // If no relative event, check fixed date events
    const fixedEvent = siteData.daily_events.find(e => e.date === currentDate);
    
    // Prioritize relative events over fixed events
    // An equinox or solstice (seasons.yml) is the day's only event, except
    // that a religious relative date is kept and shown before it
    const isoDate = `${currentYear}-${currentDate}`;
    const season = (siteData.seasons || []).find(s => s.date === isoDate);
    let eventToShow = relativeEvent || (fixedEvent ? fixedEvent.event : '');
    if (season) {
      const holyDays = siteData.relative_dates.filter(item => item.religious &&
        formatDateMMDD(calculateDateFromRule(item.rule, currentYear)) === currentDate);
      eventToShow = [...holyDays.map(item => item.event), season.event].join(' · ');
    }
    eventContainer.innerHTML = eventToShow ? `<span class="muted small">📆 ${eventToShow}</span>` : '';

    const feastContainer = document.getElementById('feast-container');
    const feast = siteData.feast_days.find(e => e.date === currentDate);
    feastContainer.innerHTML = feast ? `<span class="muted small">🕯️ ${feast.feast}</span>` : '';

    const birthdayContainer = document.getElementById('birthday-container');
    const birthday = siteData.bdays.find(b => b.date === currentDate);
    birthdayContainer.innerHTML = birthday ? `<span class="muted small">🎈 ${birthday.bday}</span>` : '';

    const songContainer = document.getElementById('song-container');
    // A moveable-feast song (relative_songs.yml) wins over the fixed date (daily_song.yml)
    const dailysong = findSongForDate(pacificTime, siteData.daily_song, siteData.relative_songs);
    if (dailysong) {
      const baseUrl = "https://music.youtube.com/watch?v=";
      songContainer.innerHTML = `<span class="muted small">📻 </span><a class="muted small" href="${baseUrl}${dailysong.songId}" target="_blank">${dailysong.track}</a>`;
    } else {
      songContainer.innerHTML = '';
    }
  }

  function showOverrideBanner() {
    const banner = document.getElementById('date-override-banner');
    const requested = new URLSearchParams(window.location.search).get('date');

    if (dateOverride) {
      const pad = n => String(n).padStart(2, '0');
      const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const time = `${pad(dateOverride.getHours())}:${pad(dateOverride.getMinutes())}`;

      // Prev/next keep an explicit ?time=, so you can step through days at one hour
      const keepTime = new URLSearchParams(window.location.search).has('time');
      const dayLink = offset => {
        const d = new Date(dateOverride.getFullYear(), dateOverride.getMonth(), dateOverride.getDate() + offset);
        return `/today/?date=${isoDate(d)}` + (keepTime ? `&time=${time}` : '');
      };
      const prevUrl = dayLink(-1);
      const nextUrl = dayLink(1);

      banner.innerHTML = `<span class="muted small">🕰️ <strong>${isoDate(dateOverride)}</strong> · ` +
        `<a href="${prevUrl}" title="Previous day (← key)">← prev</a> · ` +
        `<a href="/today/">today</a> · ` +
        `<a href="${nextUrl}" title="Next day (→ key)">next →</a></span>`;

      // Arrow keys step through days too, unless you're typing in a field
      document.addEventListener('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (e.target.closest('input, textarea, select, [contenteditable]')) return;
        if (e.key === 'ArrowLeft') window.location.href = prevUrl;
        if (e.key === 'ArrowRight') window.location.href = nextUrl;
      });
    } else if (requested) {
      banner.innerHTML = '<span class="muted small">🕰️ Ignoring that <code>date</code> — expected <code>?date=YYYY-MM-DD</code>, optionally with <code>&amp;time=HH:MM</code>.</span>';
    } else {
      banner.innerHTML = '';
    }

    banner.className = banner.innerHTML ? 'date-override-banner' : '';
  }

  showOverrideBanner();
  updateTimeElements();
  if (!dateOverride) {
    setInterval(updateTimeElements, 60000);
  }
});
</script>

<div id="event-container"></div>
<div id="feast-container"></div>
<div id="birthday-container"></div>
<div id="song-container"></div>
