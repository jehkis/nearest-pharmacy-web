'use strict';
const finnishClock = new Intl.DateTimeFormat('en-GB', {
  timeZone:'Europe/Helsinki', weekday:'short', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
});

function finnishTime(date = new Date()) {
  const parts = Object.fromEntries(finnishClock.formatToParts(date).map(p=>[p.type,p.value]));
  return {day:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(parts.weekday),
          minute:Number(parts.hour)*60+Number(parts.minute)};
}

function scheduledOpen(week, {day,minute}) {
  if(week?.length!==7) return false;
  function minutes(value) {
    if(value==='24:00') return 1440;
    if(!/^([01]?\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
    const [h,m]=value.split(':').map(Number);
    return h*60+m;
  }
  function covers(hours,previous) {
    if(hours==='24 h') return !previous;
    return hours.split(',').some(interval=>{
      const [start,end]=interval.trim().split('–').map(minutes);
      if(previous) return start>end && minute<end;
      return minute>=start && (minute<end || start>end);
    });
  }
  return covers(week[day],false) || covers(week[(day+6)%7],true);
}
if(typeof module!=='undefined') module.exports={finnishTime,scheduledOpen};
