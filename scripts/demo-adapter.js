/* Public preview: entirely fictional records. No Apps Script or network API. */
(function(root){
  'use strict';
  const screens=[['HOME','Together','DASHBOARD'],['CARE','Vitality','LIST'],['EXPLORE','Discovery','LIST'],['FUTURE','Future','LIST'],['JOURNAL','Memories','LIST'],['ROADMAP','Journey','ROADMAP']].map(([key,displayName,layoutType])=>({key,displayName,layoutType}));
  const settings={APP_NAME:'Growing Together',DEFAULT_THEME:'dark',COMPANION_ENABLED:'true',AMBIENT_SKY_ENABLED:'true'};
  const section=(key,title,rows)=>({sourceKey:key,title,primaryHeader:'Title',statusHeader:'Status',fields:[{headerName:'Title',displayLabel:'Title'},{headerName:'Detail',displayLabel:'Detail'},{headerName:'Status',displayLabel:'Status'}],rows:rows.map(([Title,Detail,Status])=>({Title,Detail,Status})),writeMode:'READ_ONLY'});
  const payloads=Object.fromEntries(screens.map(screen=>[screen.key,{screen,sections:[]}]));
  payloads.HOME.child={totalMonths:12,togetherText:'One year together'};
  payloads.HOME.actionQueue=[{title:'Routine checkup visit (+1 more · 6 Weeks)',category:'Vaccine',dueText:'Upcoming visit',screenKey:'CARE',sourceKey:'IMMUNISATION_SCHEDULE',tone:'warning'},{title:'Make time for a family walk',category:'Together',dueText:'Today',screenKey:'CARE',tone:'info'}];
  payloads.HOME.proactivePredictions=[{id:'demo_pred_1',tone:'gold',emoji:'📅',tag:'Best Date · Combined Visit',title:'Bundle 6 Weeks Vaccines + Growth Checkup',detail:'Pair the fictional 6-in-1 + Rotavirus drops with weight & length checkup in one calm morning trip.',bestDate:'2027-01-10',screenKey:'CARE',sourceKey:'IMMUNISATION_SCHEDULE'}];
  const immDemo={sourceKey:'IMMUNISATION_SCHEDULE',title:'Immunisation Schedule',primaryHeader:'Vaccine Name',statusHeader:'🔒 Status',fields:[{headerName:'Vaccine Name',displayLabel:'Vaccine'},{headerName:'Age Stage',displayLabel:'Age Stage'},{headerName:'🔒 Due Date',displayLabel:'Due Date'},{headerName:'Type / Route',displayLabel:'Route'},{headerName:'🔒 Status',displayLabel:'Status'}],rows:[
    {'Vaccine Name':'BCG (Example)','Age Stage':'Birth','Offset (Days)':0,'🔒 Due Date':'2025-12-16','Given Date':'2025-12-16','Done':true,'🔒 Status':'Completed','Type / Route':'Intradermal (Injection)','Notes / Reminders':'Fictional birth dose example.'},
    {'Vaccine Name':'OPV Birth Dose (Example)','Age Stage':'Birth','Offset (Days)':0,'🔒 Due Date':'2025-12-16','Given Date':'2025-12-16','Done':true,'🔒 Status':'Completed','Type / Route':'Oral (Drops)','Notes / Reminders':'Fictional oral birth dose.'},
    {'Vaccine Name':'Separate Alternative Dose (Example)','Age Stage':'6 Weeks','Offset (Days)':42,'🔒 Due Date':'2027-01-10','Done':false,'🔒 Status':'Superseded','Type / Route':'Intramuscular (Injection)','Notes / Reminders':'Superseded by combination dose.'},
    {'Vaccine Name':'6-in-1 Primary Dose 1 (Example)','Age Stage':'6 Weeks','Offset (Days)':42,'🔒 Due Date':'2027-01-10','Done':false,'🔒 Status':'Upcoming','Type / Route':'Intramuscular (Injection)','Notes / Reminders':'Fictional primary combination visit.'},
    {'Vaccine Name':'Rotavirus Dose 1 (Example)','Age Stage':'6 Weeks','Offset (Days)':42,'🔒 Due Date':'2027-01-10','Done':false,'🔒 Status':'Upcoming','Type / Route':'Oral (Drops)','Notes / Reminders':'Fictional oral drops at the same visit.'},
    {'Vaccine Name':'6-in-1 Primary Dose 2 (Example)','Age Stage':'10 Weeks','Offset (Days)':70,'🔒 Due Date':'2027-02-07','Done':false,'🔒 Status':'Upcoming','Type / Route':'Intramuscular (Injection)','Notes / Reminders':'Fictional follow-up visit.'}
  ],writeMode:'READ_ONLY'};
  immDemo.writeMode='CONTROLLED_UPDATE';
  immDemo.editableHeaders=['Given Date','Done','Brand Name','Manufacturer','Batch No.','Expiry Date','Place & Doctor','Notes / Reminders'];
  immDemo.rows.push({'Vaccine Name':'Rotavirus Dose 2 (Example)','Age Stage':'10 Weeks','Offset (Days)':70,'🔒 Due Date':'2027-02-07','Done':false,'🔒 Status':'Upcoming'});
  immDemo.rows.forEach((row,i)=>{
    row._rowIndex=i+12;
    for(const h of immDemo.editableHeaders) if(!(h in row)) row[h]='';
  });
  payloads.CARE.sections=[immDemo,section('demo-care','Care and everyday wellbeing',[['Family walk','Enjoy time outdoors together','Planned'],['Care appointment','Example routine check-in','Upcoming']])];
  payloads.EXPLORE.sections=[section('demo-explore','Discover through play',[['Picture books','Read together and notice curiosity','Active'],['Nature discovery','Explore textures and sounds','Planned']])];
  payloads.FUTURE.sections=[section('demo-future','Intentional future',[['Family emergency fund','Review the fictional goal together','In progress'],['Learning experiences','Make space for curiosity','Planned']])];
  payloads.JOURNAL.sections=[section('demo-journal','Moments to remember',[['A quiet morning','A fictional memory of reading together','Completed'],['Little kindness','An example of gratitude','Completed']])];
  payloads.ROADMAP.roadmap={currentIndex:1,eras:[{title:'First moments',eraTag:'Past',emoji:'✧',ageRange:'Early days',status:'past',facts:['Celebrate the small beginnings.'],screenKey:'JOURNAL',actionLabel:'Memories'},{title:'Together today',eraTag:'Present',emoji:'🌱',ageRange:'Now',status:'current',facts:['Make room for care, play and connection.'],screenKey:'HOME',actionLabel:'Together'},{title:'Growing gently',eraTag:'Future',emoji:'✦',ageRange:'Ahead',status:'future',facts:['Build habits that support curiosity and belonging.'],screenKey:'FUTURE',actionLabel:'Future'}]};
  const initial=()=>({familyJournal:true,settings,viewerLabel:'Demo Parent',childDisplayName:'Demo Child',screens,forms:[],initialScreenKey:'HOME',initialScreen:payloads.HOME,allScreens:payloads,aiStatus:{configured:false,enabled:false}});
  const today=()=>new Date().toISOString().slice(0,10);
  const then=new Date();
  then.setUTCFullYear(then.getUTCFullYear() - (today().endsWith('02-29') ? 4 : 1));
  const moments=[{key:'try',pair:['self','kid'],author:'child',date:today(),note:'I tried balancing on a line.'},{key:'play',pair:['mom','kid'],author:'parent',date:then.toISOString().slice(0,10),note:'We followed shadows in the park.'}];
  let demoRole='parent';
  let periods=[];
  const sharedEntries=()=>moments.map(({chapter,takeaway,...entry})=>{
    if(demoRole==='child' && chapter==='lesson')return entry;
    return {...entry,chapter,...(demoRole==='parent' && takeaway ? {takeaway} : {})};
  });
  const demoActions={
    updateSourceRecord:(key,id,values)=>{
      if(demoRole!=='parent'||key!==immDemo.sourceKey)throw Error('Preview dose only');
      const r=immDemo.rows.find(row=>row._rowIndex===id);
      if(!r)throw Error('Unknown demo dose');
      for(const h of immDemo.editableHeaders) if(h in values)r[h]=values[h];
      r['🔒 Status']=r.Done||r['Given Date']?'Completed':id===14?'Superseded':'Upcoming';
      return {rowIndex:id};
    },
    switchDemoJournal:()=>demoRole=demoRole==='parent'?'child':'parent',
    readFamilyJournal:()=>{
      const principles=root.demoPrinciples;
      const pick=principles.find(p=>p.key===moments[0].key);
      return {role:demoRole,choices:principles,entries:sharedEntries(),periods:periods.slice(),before:0,guide:demoRole==='child'?null:{principles,why:'From “'+pick.label+'” · sample',action:pick.action}};
    },
    saveLifeChapter:period=>{
      if(demoRole!=='parent')throw Error('Parent only');
      periods=periods.filter(p=>p.id!==period.id);
      if(!period.archive)periods.unshift({...period});
      return {periods:periods.slice()};
    },
    readFamilyRevisit:id=>{
      const period=periods.find(p=>p.id===id);
      if(id!=='today'&&!period)throw Error('Unknown chapter');
      const entries=sharedEntries().filter(e=>period ? e.date>=period.start && e.date<=period.end :
        e.date<today() && e.date.slice(5)===today().slice(5));
      return {role:demoRole,entries,before:0};
    },
    recordFamilyMoment:(key,note,requestId,{pair,chapter,takeaway,thanksTo}={})=>{
      if(demoRole==='child' && (chapter==='lesson'||takeaway))throw Error('Parent only');
      if(!root.demoPrinciples.some(p=>p.key===key))throw Error('Unknown activity');
      if(chapter==='gratitude' && (!thanksTo || pair?.length || !note.trim()))throw Error('Check gratitude');
      moments.unshift({key,note,pair,chapter,takeaway,thanksTo,author:demoRole,date:new Date().toISOString().slice(0,10)});
      return {saved:true};
    },
    getInitialAppData:initial,refreshAppData:initial,getScreenData:key=>payloads[key],
    getRemainingScreensData:()=>({screens:payloads}),
    getAppSettingsPayload:()=>({settings,profile:{},domainInsights:[],aiStatus:{enabled:false,configured:false}})
  };
  function runner(ok=()=>{},fail=()=>{}){
    return new Proxy({}, {get(_,key){
      if(key==='withSuccessHandler')return fn=>runner(fn,fail);
      if(key==='withFailureHandler')return fn=>runner(ok,fn);
      return (...args)=>Promise.resolve().then(()=>{
        if(!Object.prototype.hasOwnProperty.call(demoActions,key))throw Error('Public preview: this feature requires your own private installation.');
        const data=demoActions[key](...args);if(!data)throw Error('Unknown demo screen');
        if(key==="readFamilyRevisit"||key==="saveLifeChapter"||key==="switchDemoJournal"||key==="readFamilyJournal"||key==="recordFamilyMoment")return data;
        return {success:true,timestamp:new Date().toISOString(),data:JSON.parse(JSON.stringify(data))};
      }).then(ok,fail);
    }});
  }
  if(typeof module==='object'&&module.exports)module.exports={runner,initial};
  else{const values=new Map();root.GT_DEMO_STORAGE={getItem:k=>values.has(k)?values.get(k):null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};root.google={script:{run:runner()}};}
})(typeof window==='undefined'?null:window);
