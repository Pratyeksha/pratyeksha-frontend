// Operator portal handler "exportToExcel", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import axios from 'axios';
import { rollupByDate, BASE_URL } from '../operatorShared.jsx';

export function createExportToExcel({
  _cgstPct, _sgstPct, _totalGstPct, aggregatorAnalytics, analytics, canonicalMonthRevenue,
  extraAnalytics, filteredStaff, inventory, monthlySalaryRecords, ordersDataRef, profitabilityData,
  showNotif, staff, staffEfficiency, tenantConfig, tenantId, topPerformers, trendsData, viewDate,
  waitlistAnalytics, wastageAnalytics
}) {
  const exportToExcel = async (type = 'daily') => {
  import('xlsx').then(async XLSX => {
    const ordersData = ordersDataRef.current; // freshest bills (state may lag the refresh just before export)
    const wb = XLSX.utils.book_new();

    // ── STYLE HELPERS ── (unchanged)
    const GOLD  = 'C8A951';
    const DARK  = '1A1A1A';
    const MID   = '2A2A2A';
    const WHITE = 'FFFFFF';
    const GREEN = '1D9E75';
    const RED   = 'C0392B';
    const AMBER = 'BA7517';
    const BLUE  = '2980B9';
    const PINK  = 'F87171';

    const hdrStyle = (bgHex = DARK, fgHex = GOLD, bold = true, sz = 10) => ({
      font: { name: 'Arial', bold, sz, color: { rgb: fgHex } },
      fill: { patternType: 'solid', fgColor: { rgb: bgHex } },
      alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
      border: { bottom: { style: 'medium', color: { rgb: GOLD } } }
    });

    const cellStyle = (bold = false, fgHex = WHITE, bgHex = '111111', align = 'left') => ({
      font: { name: 'Arial', bold, sz: 9, color: { rgb: fgHex } },
      fill: { patternType: 'solid', fgColor: { rgb: bgHex } },
      alignment: { horizontal: align, vertical: 'center' },
      border: { bottom: { style: 'thin', color: { rgb: '222222' } } }
    });

    const numFmt = (bold = false, color = WHITE) => ({
      font: { name: 'Arial', bold, sz: 9, color: { rgb: color } },
      fill: { patternType: 'solid', fgColor: { rgb: '111111' } },
      alignment: { horizontal: 'right', vertical: 'center' },
      border: { bottom: { style: 'thin', color: { rgb: '222222' } } },
      numFmt: '#,##0'
    });

    const titleStyle = () => ({
      font: { name: 'Arial', bold: true, sz: 14, color: { rgb: GOLD } },
      fill: { patternType: 'solid', fgColor: { rgb: '050505' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    });

    const subStyle = () => ({
      font: { name: 'Arial', bold: false, sz: 9, color: { rgb: '666666' } },
      fill: { patternType: 'solid', fgColor: { rgb: '050505' } },
      alignment: { horizontal: 'left', vertical: 'center' }
    });

    const kpiStyle = (color = GOLD) => ({
      font: { name: 'Arial', bold: true, sz: 16, color: { rgb: color } },
      fill: { patternType: 'solid', fgColor: { rgb: '0D0D0D' } },
      alignment: { horizontal: 'center', vertical: 'center' },
      border: { top: { style: 'medium', color: { rgb: color } }, bottom: { style: 'thin', color: { rgb: '1A1A1A' } }, left: { style: 'thin', color: { rgb: '1A1A1A' } }, right: { style: 'thin', color: { rgb: '1A1A1A' } } }
    });

    const kpiLabelStyle = () => ({
      font: { name: 'Arial', bold: true, sz: 7, color: { rgb: '666666' } },
      fill: { patternType: 'solid', fgColor: { rgb: '0D0D0D' } },
      alignment: { horizontal: 'center', vertical: 'center' },
      border: { top: { style: 'thin', color: { rgb: '1A1A1A' } }, bottom: { style: 'medium', color: { rgb: GOLD } }, left: { style: 'thin', color: { rgb: '1A1A1A' } }, right: { style: 'thin', color: { rgb: '1A1A1A' } } }
    });

    const statusStyle = (isPaid) => ({
      font: { name: 'Arial', bold: true, sz: 8, color: { rgb: isPaid ? GREEN : AMBER } },
      fill: { patternType: 'solid', fgColor: { rgb: isPaid ? '0A1F17' : '1A1208' } },
      alignment: { horizontal: 'center', vertical: 'center' },
      border: { bottom: { style: 'thin', color: { rgb: '222222' } } }
    });

    const styleCell = (ws, addr, style) => {
      if (!ws[addr]) ws[addr] = { v: ws[addr]?.v ?? '', t: 's' };
      ws[addr].s = style;
    };

    const addTitleBlock = (ws, title, subtitle, reportDate) => {
      const r0 = [title, '', '', '', '', '', '', ''];
      const r1 = [subtitle, '', '', '', '', '', '', ''];
      const r2 = [`Report Period: ${reportDate} · Generated: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`, '', '', '', '', '', '', ''];
      const r3 = new Array(8).fill('');
      XLSX.utils.sheet_add_aoa(ws, [r0, r1, r2, r3], { origin: 'A1' });
      styleCell(ws, 'A1', titleStyle());
      styleCell(ws, 'A2', subStyle());
      styleCell(ws, 'A3', subStyle());
      if (!ws['!merges']) ws['!merges'] = [];
      ws['!merges'].push(
        { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } },
        { s: { r: 2, c: 0 }, e: { r: 2, c: 7 } }
      );
    };

    const istNow = new Date(new Date().getTime() + 330 * 60 * 1000);
    const todayStr = istNow.toISOString().split('T')[0];
    const exportMonthStr = viewDate.getFullYear() + '-' + String(viewDate.getMonth() + 1).padStart(2, '0');

    // ── INVENTORY ONLY EXPORT ── (unchanged)
    if (type === 'inventory') {
      const ws = {};
      const totalValue = inventory.reduce((a, i) => a + Math.max(0, Math.round(i.currentStock * (i.weightedAvgCost || i.costPrice || 0))), 0);
      const lowItems = inventory.filter(i => i.currentStock <= i.minThreshold).length;

      addTitleBlock(ws, `${tenantConfig?.name || tenantId} — INVENTORY REGISTER`, 'Full ingredient ledger with WAC, stock value, and status', todayStr);

      const kpiData = [
        ['TOTAL ITEMS', 'TOTAL VALUE', 'LOW STOCK', 'HEALTHY'],
        [inventory.length, `₹${totalValue.toLocaleString()}`, lowItems, inventory.length - lowItems]
      ];
      XLSX.utils.sheet_add_aoa(ws, kpiData, { origin: 'A5' });
      ['A5', 'C5', 'E5', 'G5'].forEach(addr => styleCell(ws, addr, kpiLabelStyle()));
      ws['A6'] = { v: inventory.length, t: 'n', s: kpiStyle(GOLD) };
      ws['C6'] = { v: `₹${totalValue.toLocaleString()}`, t: 's', s: kpiStyle(GREEN) };
      ws['E6'] = { v: lowItems, t: 'n', s: kpiStyle(lowItems > 0 ? RED : GREEN) };
      ws['G6'] = { v: inventory.length - lowItems, t: 'n', s: kpiStyle(GREEN) };
      [['A5','B5'],['C5','D5'],['E5','F5'],['G5','H5'],['A6','B6'],['C6','D6'],['E6','F6'],['G6','H6']].forEach(([s,e]) => {
        if (!ws['!merges']) ws['!merges'] = [];
        const sr = parseInt(s[1])-1, sc = s.charCodeAt(0)-65, er = parseInt(e[1])-1, ec = e.charCodeAt(0)-65;
        ws['!merges'].push({ s:{r:sr,c:sc}, e:{r:er,c:ec} });
      });

      const headers = ['Ingredient','Unit','Current Stock','Min Threshold','WAC (₹/unit)','Last Buy (₹)','Stock Value (₹)','Status','Drift'];
      XLSX.utils.sheet_add_aoa(ws, [headers], { origin: 'A8' });
      headers.forEach((_, ci) => { const addr = XLSX.utils.encode_cell({r:7,c:ci}); styleCell(ws, addr, hdrStyle()); });

      inventory.forEach((item, ri) => {
        const row = ri + 9;
        const isLow = item.currentStock <= item.minThreshold;
        const wac = item.weightedAvgCost || item.costPrice || 0;
        const last = item.lastPurchasePrice || wac;
        const drift = wac > 0 ? ((last-wac)/wac*100).toFixed(1) : '—';
        const driftNum = wac > 0 ? (last-wac)/wac*100 : 0;
        const stockVal = Math.max(0, Math.round(item.currentStock * wac));
        const altBg = ri%2===0 ? '0D0D0D' : '111111';
        const rowData = [item.itemName, item.unit, item.currentStock, item.minThreshold, wac.toFixed(2), last.toFixed(2), stockVal, isLow ? '⚠ LOW STOCK' : '✓ OK', drift!=='—'?`${driftNum>0?'+':''}${drift}%`:'—'];
        rowData.forEach((val, ci) => {
          const addr = XLSX.utils.encode_cell({r:row-1,c:ci});
          if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(true,WHITE,altBg)};
          else if (ci===1) ws[addr]={v:val,t:'s',s:cellStyle(false,'888888',altBg,'center')};
          else if ([2,3].includes(ci)) ws[addr]={v:val,t:'n',s:{...numFmt(false,isLow&&ci===2?'E74C3C':GOLD),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if ([4,5].includes(ci)) ws[addr]={v:val,t:'s',s:cellStyle(false,'888888',altBg,'right')};
          else if (ci===6) ws[addr]={v:val,t:'n',s:{...numFmt(true,GREEN),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===7) ws[addr]={v:val,t:'s',s:statusStyle(!isLow)};
          else ws[addr]={v:val,t:'s',s:cellStyle(false,driftNum>25?RED:driftNum>10?AMBER:GREEN,altBg,'center')};
        });
      });

      const footerRow = inventory.length + 9;
      const footerData = ['TOTAL STOCK VALUE','','','','','',`₹${totalValue.toLocaleString()}`,'',''];
      XLSX.utils.sheet_add_aoa(ws, [footerData], { origin: `A${footerRow}` });
      footerData.forEach((_,ci) => { const addr = XLSX.utils.encode_cell({r:footerRow-1,c:ci}); styleCell(ws,addr,ci===0?hdrStyle(DARK,GOLD,true,9):ci===6?hdrStyle('0A2A1A',GREEN,true,10):hdrStyle()); });
      if (!ws['!merges']) ws['!merges']=[];
      ws['!merges'].push({s:{r:footerRow-1,c:0},e:{r:footerRow-1,c:5}});
      ws['!merges'].push({s:{r:footerRow-1,c:6},e:{r:footerRow-1,c:8}});
      ws['!ref'] = XLSX.utils.encode_range({s:{r:0,c:0},e:{r:footerRow,c:8}});
      ws['!cols'] = [24,8,14,14,14,14,16,12,10].map(w=>({wch:w}));
      ws['!rows'] = [{hpt:28},{hpt:14},{hpt:14},{hpt:8},{hpt:20},{hpt:28},{hpt:8},{hpt:20}];
      XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
      XLSX.writeFile(wb, `Pratyeksha_Inventory_${todayStr}.xlsx`);
      showNotif('Inventory report exported — premium format');
      return;
    }

    // `analytics` only holds the month selected in the header. Daily/weekly exports of another month silently produced an
    // empty (all-zero) report, so refuse instead.
    if ((type === 'daily' || type === 'weekly') && exportMonthStr !== todayStr.slice(0, 7)) {
      showNotif('Daily/Weekly export uses the current month. Switch the month selector to this month first.', 'error');
      return;
    }
    // ── FILTER DATA BY PERIOD ──
    let filteredData = analytics;
    let periodLabel = '';
    if (type==='daily') {
      filteredData = analytics.filter(d=>d._id===todayStr);
      periodLabel = `Daily · ${todayStr}`;
    } else if (type==='weekly') {
      const weekAgo = new Date(istNow.getTime()-6*24*60*60*1000).toISOString().split('T')[0];
      // The loaded month is the only one in `analytics`; in the first 6 days of a month the week reaches into the previous month, so pull those days in too.
      let weekPool = analytics;
      if (weekAgo.slice(0, 7) !== todayStr.slice(0, 7)) {
        try {
          const prevRes = await axios.get(`${BASE_URL}/admin/analytics/${tenantId}?month=${weekAgo.slice(0, 7)}`);
          weekPool = [...(prevRes.data?.salesData || []), ...analytics];
        } catch { /* fall back to the loaded month only */ }
      }
      filteredData = weekPool.filter(d=>d._id>=weekAgo&&d._id<=todayStr);
      periodLabel = `Weekly · ${weekAgo} to ${todayStr}`;
    } else if (type==='monthly') {
      filteredData = analytics.filter(d=>d._id?.startsWith(exportMonthStr));
      periodLabel = `Monthly · ${viewDate.toLocaleString('default',{month:'long',year:'numeric'})}`;
    } else if (type === 'annual') {
      const year = viewDate.getFullYear();
      // `analytics` only holds the month selected in the header, so this "Calendar Year" report used to contain a single month
      // (a wrong revenue / GST figure in a tax export). Pull every month of the year up to today.
      const lastMonth = year === Number(todayStr.slice(0, 4)) ? Number(todayStr.slice(5, 7)) : 12;
      const yearMonths = Array.from({ length: lastMonth }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`);
      const pool = new Map();
      analytics.filter(d => d._id?.startsWith(`${year}-`)).forEach(d => pool.set(d._id, d));
      const others = yearMonths.filter(m => m !== exportMonthStr);
      const settled = await Promise.allSettled(others.map(m => axios.get(`${BASE_URL}/admin/analytics/${tenantId}?month=${m}`)));
      let failedMonths = 0;
      settled.forEach(r => {
        if (r.status === 'fulfilled') (r.value.data?.salesData || []).forEach(d => { if (d._id) pool.set(d._id, d); });
        else failedMonths += 1;
      });
      if (failedMonths > 0) showNotif(`${failedMonths} month${failedMonths > 1 ? 's' : ''} could not be loaded — the annual totals are incomplete`, 'error');
      filteredData = [...pool.values()].sort((a, b) => String(a._id).localeCompare(String(b._id)));
      periodLabel = `Annual · Calendar Year ${year}`; // data is Jan–Dec; "FY 2026-27" (an Apr–Mar year) was wrong in a tax/accounting export
    }

    filteredData = rollupByDate(filteredData); // per-bill rows -> one row per date (sheets below are date summaries)

    const totalRev       = filteredData.reduce((a,b)=>a+(b.revenue||0),0);
    const totalOrders    = filteredData.reduce((a,b)=>a+(b.count||0),0);
    const totalCash      = filteredData.reduce((a,b)=>a+(b.cash||0),0);
    const totalUPI       = filteredData.reduce((a,b)=>a+(b.upi||0),0);
    const totalCard      = filteredData.reduce((a,b)=>a+(b.card||0),0);
    const avgOrder       = totalOrders>0 ? Math.round(totalRev/totalOrders) : 0;
    const totalInvValue  = inventory.reduce((a,i)=>a+Math.max(0,Math.round(i.currentStock*(i.weightedAvgCost||i.costPrice||0))),0);
    // Dishes with NO recipe have an unknown ingredient cost; the API reports them with cost 0, i.e. a fabricated 100% margin. Counting
    // them inflated both Gross Profit and the margin. Profit and margin are therefore taken over COSTED dishes only, and the margin
    // divides by those same dishes' revenue (profitabilityData is whole-month data, so this also keeps the base consistent for
    // daily / weekly exports - dividing by one day's revenue gave margins like 900%).
    const costedDishes = profitabilityData.filter(d => d.hasRecipe);
    const totalGrossProfit = costedDishes.reduce((a,b)=>a+(b.grossProfit||0),0);
    const costedRevenue = costedDishes.reduce((a,b)=>a+(b.totalRevenue||0),0);
    const overallMargin  = costedRevenue>0 ? Math.round((totalGrossProfit/costedRevenue)*100) : 0;
    const totalIngredientCost = profitabilityData.reduce((a,b)=>a+(b.totalIngredientCost||0),0);

    // ══════════════════════════════════
    // SHEET 1: EXECUTIVE DASHBOARD (unchanged)
    // ══════════════════════════════════
    {
      const ws = {};
      addTitleBlock(ws, `${tenantConfig?.name||tenantId} — EXECUTIVE DASHBOARD`, `Performance summary for ${periodLabel}`, todayStr);

      const kpiLabels = ['TOTAL REVENUE','TOTAL ORDERS','AVG ORDER VALUE','GROSS MARGIN'];
      const kpiValues = [`₹${totalRev.toLocaleString()}`,totalOrders,`₹${avgOrder.toLocaleString()}`,`${overallMargin}%`];
      const kpiColors = [GREEN,GOLD,BLUE,overallMargin>40?GREEN:AMBER];
      kpiLabels.forEach((label,i)=>{
        const col = String.fromCharCode(65+i*2);
        ws[`${col}5`]={v:label,t:'s',s:kpiLabelStyle()};
        ws[`${col}6`]={v:kpiValues[i],t:'s',s:kpiStyle(kpiColors[i])};
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:4,c:i*2},e:{r:4,c:i*2+1}});
        ws['!merges'].push({s:{r:5,c:i*2},e:{r:5,c:i*2+1}});
      });

      const payRow = [
        ['PAYMENT BREAKDOWN','','','','','','',''],
        ['Mode','Amount (₹)','% of Revenue','','','','',''],
        ['Cash',totalCash,totalRev>0?`${Math.round((totalCash/totalRev)*100)}%`:'0%','','','','',''],
        ['UPI', totalUPI,totalRev>0?`${Math.round((totalUPI/totalRev)*100)}%`:'0%','','','','',''],
        ['Card',totalCard,totalRev>0?`${Math.round((totalCard/totalRev)*100)}%`:'0%','','','','',''],
      ];
      XLSX.utils.sheet_add_aoa(ws, payRow, { origin: 'A8' });
      styleCell(ws,'A8',hdrStyle());
      if (!ws['!merges']) ws['!merges']=[];
      ws['!merges'].push({s:{r:7,c:0},e:{r:7,c:7}});
      ['A9','B9','C9'].forEach(addr=>styleCell(ws,addr,hdrStyle(MID,GOLD)));

      const maxRev = Math.max(...filteredData.map(d=>d.revenue||0),1);
      const trendHeaders = ['Date','Revenue (₹)','Orders','Avg (₹)','Cash','UPI','Card','Bar Chart'];
      XLSX.utils.sheet_add_aoa(ws,[[''],['DAILY REVENUE BREAKDOWN','','','','','','','']],{origin:'A14'});
      styleCell(ws,'A15',hdrStyle());
      if (!ws['!merges']) ws['!merges']=[];
      ws['!merges'].push({s:{r:14,c:0},e:{r:14,c:7}});
      XLSX.utils.sheet_add_aoa(ws,[trendHeaders],{origin:'A16'});
      trendHeaders.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:15,c:ci}),hdrStyle()));

      filteredData.forEach((d,ri)=>{
        const barLen = Math.round((d.revenue/maxRev)*20);
        const bar = '█'.repeat(barLen)+'░'.repeat(20-barLen);
        const avg = d.count>0?Math.round(d.revenue/d.count):0;
        const altBg = ri%2===0?'0D0D0D':'111111';
        const row = [d._id,d.revenue||0,d.count||0,avg,d.cash||0,d.upi||0,d.card||0,bar];
        row.forEach((val,ci)=>{
          const addr = XLSX.utils.encode_cell({r:16+ri,c:ci});
          if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(false,'888888',altBg)};
          else if (ci===7) ws[addr]={v:val,t:'s',s:{...cellStyle(false,GOLD,altBg),font:{name:'Consolas',sz:7,color:{rgb:GOLD}}}};
          else ws[addr]={v:val,t:'n',s:{...numFmt(false,ci===1?GREEN:WHITE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
        });
      });

      const sfRow = filteredData.length+17;
      const sfData = ['TOTALS / AVERAGES',totalRev,totalOrders,avgOrder,totalCash,totalUPI,totalCard,''];
      XLSX.utils.sheet_add_aoa(ws,[sfData],{origin:`A${sfRow}`});
      sfData.forEach((val,ci)=>{
        const addr = XLSX.utils.encode_cell({r:sfRow-1,c:ci});
        ws[addr]={v:val,t:ci===0?'s':'n',s:ci===0?hdrStyle(DARK,GOLD,true):{...numFmt(true,GREEN),fill:{patternType:'solid',fgColor:{rgb:DARK}}}};
      });

      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:sfRow+2,c:7}});
      ws['!cols']=[16,14,10,12,12,12,12,22].map(w=>({wch:w}));
      ws['!rows']=[{hpt:30},{hpt:14},{hpt:12},{hpt:8},{hpt:22},{hpt:30}];
      XLSX.utils.book_append_sheet(wb, ws, 'Dashboard');
    }

    // ══════════════════════════════════
    // SHEET 2: PROFITABILITY MATRIX (unchanged)
    // ══════════════════════════════════
    if (profitabilityData.length > 0) {
      const ws = {};
      addTitleBlock(ws, `${tenantConfig?.name||tenantId} — DISH PROFITABILITY MATRIX`, 'Menu Engineering: Stars, Plowhorses, Puzzles & Dogs', periodLabel);

      // Benchmarks over COSTED dishes only: a dish with no recipe is reported at a fabricated 100% margin, which dragged the average
      // up and pushed genuinely good dishes into "Plowhorse"/"Dog".
      const costedForMatrix = profitabilityData.filter(d => d.hasRecipe);
      const benchmarkSet = costedForMatrix.length ? costedForMatrix : profitabilityData;
      const avgSold = benchmarkSet.reduce((a,b)=>a+(b.totalQtySold||0),0)/benchmarkSet.length;
      const avgMargin = benchmarkSet.reduce((a,b)=>a+(b.marginPct||0),0)/benchmarkSet.length;
      const classify = (d) => {
        if (!d.hasRecipe) return {label:'— NO RECIPE', color:GOLD};
        const highSales=(d.totalQtySold||0)>=avgSold, highMargin=(d.marginPct||0)>=avgMargin;
        if (highSales&&highMargin) return {label:'⭐ STAR',color:GREEN};
        if (highSales&&!highMargin) return {label:'PLOWHORSE',color:BLUE};
        if (!highSales&&highMargin) return {label:'❓ PUZZLE',color:AMBER};
        return {label:'DOG',color:RED};
      };

      const starCount = profitabilityData.filter(d=>classify(d).label.includes('STAR')).length;
      const phCount   = profitabilityData.filter(d=>classify(d).label.includes('PLOWHORSE')).length;
      const dogCount  = profitabilityData.filter(d=>classify(d).label.includes('DOG')).length;
      const kpiLabels = ['AVG MARGIN','STARS','PLOWHORSES','DOGS'];
      const kpiValues = [`${Math.round(avgMargin)}%`,starCount,phCount,dogCount];
      const kpiColors = [overallMargin>40?GREEN:AMBER,GREEN,BLUE,RED];
      kpiLabels.forEach((label,i)=>{
        const col=String.fromCharCode(65+i*2);
        ws[`${col}5`]={v:label,t:'s',s:kpiLabelStyle()};
        ws[`${col}6`]={v:kpiValues[i],t:'s',s:kpiStyle(kpiColors[i])};
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:4,c:i*2},e:{r:4,c:i*2+1}});
        ws['!merges'].push({s:{r:5,c:i*2},e:{r:5,c:i*2+1}});
      });

      const headers = ['Rank','Dish Name','Category','Selling ₹','Cost ₹/serving','Margin %','Qty Sold','Total Revenue','Total Cost','Gross Profit','P&L','Recipe','Segment'];
      XLSX.utils.sheet_add_aoa(ws,[[''],headers],{origin:'A8'});
      headers.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:8,c:ci}),hdrStyle()));

      profitabilityData.forEach((d,ri)=>{
        const cls=classify(d), altBg=ri%2===0?'0D0D0D':'111111';
        const profitColor=(d.grossProfit||0)>0?GREEN:RED;
        const marginColor=(d.marginPct||0)>50?GREEN:(d.marginPct||0)>30?GOLD:RED;
        const row=[ri+1,d.name,(d.category||'').replace('cat_','').replace(/_/g,' '),d.sellingPrice||0,d.ingredientCostPerServing||0,d.marginPct||0,d.totalQtySold||0,d.totalRevenue||0,Math.round(d.totalIngredientCost||0),Math.round(d.grossProfit||0),(d.grossProfit||0)>0?'PROFIT':'LOSS',d.hasRecipe?'LINKED':'ESTIMATE',cls.label];
        row.forEach((val,ci)=>{
          const addr=XLSX.utils.encode_cell({r:9+ri,c:ci});
          if (ci===0) ws[addr]={v:val,t:'n',s:cellStyle(false,'555555',altBg,'center')};
          else if (ci===1) ws[addr]={v:val,t:'s',s:cellStyle(true,WHITE,altBg)};
          else if (ci===2) ws[addr]={v:val,t:'s',s:cellStyle(false,'666666',altBg)};
          else if ([3,4].includes(ci)) ws[addr]={v:val,t:'n',s:{...numFmt(false,ci===4?AMBER:WHITE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===5) ws[addr]={v:`${val}%`,t:'s',s:cellStyle(true,marginColor,altBg,'center')};
          else if ([6,7,8,9].includes(ci)) ws[addr]={v:val,t:'n',s:{...numFmt(ci===9,ci===9?profitColor:ci===7?GREEN:WHITE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===10) ws[addr]={v:val,t:'s',s:statusStyle(val==='PROFIT')};
          else if (ci===11) ws[addr]={v:val,t:'s',s:cellStyle(false,d.hasRecipe?GREEN:AMBER,altBg,'center')};
          else ws[addr]={v:val,t:'s',s:{...cellStyle(true,cls.color,altBg,'center'),font:{name:'Arial',bold:true,sz:8,color:{rgb:cls.color}}}};
        });
      });

      const lastRow=profitabilityData.length+10;
      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:lastRow,c:12}});
      ws['!cols']=[6,22,14,10,14,10,10,14,12,14,10,10,14].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'Profitability');
    }

    // ══════════════════════════════════
    // SHEET 3: TOP DISHES (unchanged)
    // ══════════════════════════════════
    if (topPerformers.length > 0) {
      const ws = {};
      addTitleBlock(ws,`${tenantConfig?.name||tenantId} — DISH PERFORMANCE`,'Top and bottom performing menu items',periodLabel);
      const maxSold=Math.max(...topPerformers.map(d=>d.sold||0),1);
      const headers=['Rank','Dish Name','Category','Units Sold','Performance Bar','Contribution'];
      XLSX.utils.sheet_add_aoa(ws,[[''],[''],headers],{origin:'A5'});
      headers.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:6,c:ci}),hdrStyle()));
      const totalSold=topPerformers.reduce((a,b)=>a+(b.sold||0),0);
      topPerformers.forEach((d,ri)=>{
        const barLen=Math.round((d.sold/maxSold)*25);
        const bar='█'.repeat(barLen)+'░'.repeat(25-barLen);
        const pct=totalSold>0?`${Math.round((d.sold/totalSold)*100)}%`:'—';
        const altBg=ri%2===0?'0D0D0D':'111111';
        const medal=ri===0?'#1':ri===1?'#2':ri===2?'#3':`#${ri+1}`;
        const row=[medal,d.name,(d.category||'').replace('cat_','').replace(/_/g,' '),d.sold||0,bar,pct];
        row.forEach((val,ci)=>{
          const addr=XLSX.utils.encode_cell({r:7+ri,c:ci});
          if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(true,GOLD,altBg,'center')};
          else if (ci===1) ws[addr]={v:val,t:'s',s:cellStyle(true,WHITE,altBg)};
          else if (ci===2) ws[addr]={v:val,t:'s',s:cellStyle(false,'666666',altBg)};
          else if (ci===3) ws[addr]={v:val,t:'n',s:{...numFmt(true,GREEN),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===4) ws[addr]={v:val,t:'s',s:{font:{name:'Consolas',sz:7,color:{rgb:GOLD}},fill:{patternType:'solid',fgColor:{rgb:altBg}},alignment:{horizontal:'left',vertical:'center'}}};
          else ws[addr]={v:val,t:'s',s:cellStyle(false,GREEN,altBg,'center')};
        });
      });
      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:topPerformers.length+8,c:5}});
      ws['!cols']=[8,26,16,12,28,12].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'Top Dishes');
    }

    // ══════════════════════════════════
    // SHEET 4: ★ NEW — P&L + BREAK-EVEN
    // ══════════════════════════════════
    if (profitabilityData.length > 0) {
      const ws = {};
      addTitleBlock(ws, `${tenantConfig?.name||tenantId} — P&L & BREAK-EVEN`, `Full-month statement for ${viewDate.toLocaleString('en-IN',{month:'long',year:'numeric'})} (not limited to ${periodLabel})`, todayStr);

      const monthStr = exportMonthStr;
      const monthlyPayroll = staffEfficiency.reduce((a,s)=>{
        const rec = monthlySalaryRecords.find(r=>r.staffId?.toString()===s._id?.toString()&&r.monthStr===monthStr);
        return a+(Number(rec?.netSalary ?? rec?.baseSalary ?? s.baseSalary)||0);
      },0);
      const extraRev    = extraAnalytics?.totalRevenue||0;
      const extraCost   = extraAnalytics?.totalCost||0;
const totalRevPL = canonicalMonthRevenue + (extraAnalytics?.totalRevenue || 0);
      const ingCostPL   = totalIngredientCost+extraCost;
      const grossPL     = totalRevPL-ingCostPL;
      const netPL       = grossPL-monthlyPayroll;
      const netMarginPct = totalRevPL>0?Math.round((netPL/totalRevPL)*100):0;
      const foodCostPct  = totalRevPL>0?(ingCostPL/totalRevPL):0.3;
      const contribPct   = 1-foodCostPct;
      const breakEvenRev = contribPct>0?monthlyPayroll/contribPct:0;
      const daysInMonth  = new Date(viewDate.getFullYear(),viewDate.getMonth()+1,0).getDate();
      const breakEvenDay = breakEvenRev/daysInMonth;
      const progressPct  = breakEvenRev>0?Math.min(100,Math.round((totalRevPL/breakEvenRev)*100)):0;
      const totalCovers  = trendsData?.customers?.total||0;
      const costPerCover = totalCovers>0?Math.round(ingCostPL/totalCovers):0;

      // KPIs
      const kpiLabels=['TOTAL REVENUE','GROSS PROFIT','NET PROFIT','NET MARGIN'];
      const kpiValues=[`₹${totalRevPL.toLocaleString()}`,`₹${grossPL.toLocaleString()}`,`₹${netPL.toLocaleString()}`,`${netMarginPct}%`];
      const kpiColors=[GREEN,GOLD,netPL>=0?GREEN:RED,netMarginPct>15?GREEN:netMarginPct>5?AMBER:RED];
      kpiLabels.forEach((label,i)=>{
        const col=String.fromCharCode(65+i*2);
        ws[`${col}5`]={v:label,t:'s',s:kpiLabelStyle()};
        ws[`${col}6`]={v:kpiValues[i],t:'s',s:kpiStyle(kpiColors[i])};
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:4,c:i*2},e:{r:4,c:i*2+1}});
        ws['!merges'].push({s:{r:5,c:i*2},e:{r:5,c:i*2+1}});
      });

      // P&L table
      const plData = [
        ['P&L STATEMENT',''],
        ['LINE ITEM','AMOUNT (₹)'],
        ['Total Revenue (Menu + Extras)',totalRevPL],
        ['(-) Ingredient Cost',ingCostPL],
        ['= Gross Profit',grossPL],
        ['(-) Staff Payroll',monthlyPayroll],
        ['= Net Profit',netPL],
        ['',''],
        ['Net Margin %',`${netMarginPct}%`],
        ['Food Cost % of Revenue',`${Math.round(foodCostPct*100)}%`],
        ['Cost Per Cover',`₹${costPerCover}`],
      ];
      XLSX.utils.sheet_add_aoa(ws,plData,{origin:'A8'});
      styleCell(ws,'A8',hdrStyle(DARK,GOLD,true,11));
      if (!ws['!merges']) ws['!merges']=[];
      ws['!merges'].push({s:{r:7,c:0},e:{r:7,c:1}});
      styleCell(ws,'A9',hdrStyle(MID,GOLD));
      styleCell(ws,'B9',hdrStyle(MID,GOLD));
      plData.slice(2).forEach((row,ri)=>{
        const r=10+ri;
        const isTotal=row[0].startsWith('=');
        const isDed=row[0].startsWith('(-)');
        const altBg=ri%2===0?'0D0D0D':'111111';
        const aAddr=`A${r}`, bAddr=`B${r}`;
        ws[aAddr]={v:row[0],t:'s',s:cellStyle(isTotal,isTotal?GOLD:isDed?AMBER:WHITE,isTotal?DARK:altBg)};
        if (typeof row[1]==='number') {
          ws[bAddr]={v:row[1],t:'n',s:{...numFmt(isTotal,isTotal?GOLD:isDed?AMBER:netPL>=0?GREEN:RED),fill:{patternType:'solid',fgColor:{rgb:isTotal?DARK:altBg}}}};
        } else {
          ws[bAddr]={v:row[1],t:'s',s:cellStyle(isTotal,isTotal?GOLD:WHITE,isTotal?DARK:altBg,'right')};
        }
      });

      // Break-even section
      const beStart=10+plData.slice(2).length+2;
      const beData=[
        ['BREAK-EVEN ANALYSIS',''],
        ['Monthly Payroll (Fixed Cost)',monthlyPayroll],
        ['Contribution Margin %',`${Math.round(contribPct*100)}%`],
        ['Break-Even Revenue Needed',Math.round(breakEvenRev)],
        ['Break-Even Per Day',Math.round(breakEvenDay)],
        ['Actual Revenue This Month',totalRevPL],
        ['Break-Even Progress',`${progressPct}%`],
        ['Status',progressPct>=100?'✓ ACHIEVED':'⚠ IN PROGRESS'],
      ];
      XLSX.utils.sheet_add_aoa(ws,beData,{origin:`A${beStart}`});
      styleCell(ws,`A${beStart}`,hdrStyle(DARK,BLUE,true,11));
      if (!ws['!merges']) ws['!merges']=[];
      ws['!merges'].push({s:{r:beStart-1,c:0},e:{r:beStart-1,c:1}});
      beData.slice(1).forEach((row,ri)=>{
        const r=beStart+1+ri;
        const altBg=ri%2===0?'0D0D0D':'111111';
        ws[`A${r}`]={v:row[0],t:'s',s:cellStyle(false,'888888',altBg)};
        if (typeof row[1]==='number') {
          ws[`B${r}`]={v:row[1],t:'n',s:{...numFmt(true,GOLD),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
        } else {
          const isAchieved=row[1]==='✓ ACHIEVED';
          ws[`B${r}`]={v:row[1],t:'s',s:cellStyle(true,isAchieved?GREEN:AMBER,altBg,'right')};
        }
      });

      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:beStart+beData.length+2,c:7}});
      ws['!cols']=[32,20,12,12,12,12,12,12].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'P&L & Break-Even');
    }

    // ══════════════════════════════════
    // SHEET 5: ★ NEW — WASTAGE LOG
    // ══════════════════════════════════
    if (wastageAnalytics && (wastageAnalytics.totalEntries||0) > 0) {
      const ws = {};
      addTitleBlock(ws,`${tenantConfig?.name||tenantId} — WASTAGE COST INTELLIGENCE`,`Kitchen wastage log — ${wastageAnalytics.monthLabel||periodLabel}`,todayStr);

      const totalRevForWaste = profitabilityData.reduce((a,b)=>a+(b.totalRevenue||0),0)+(extraAnalytics?.totalRevenue||0);
      const wastagePct = totalRevForWaste>0?((wastageAnalytics.totalCost||0)/totalRevForWaste*100).toFixed(1):0;

      const kpiLabels=['TOTAL COST LOST','ENTRIES LOGGED','WASTAGE % OF REV','TOP WASTED'];
      const topWastedItem=(wastageAnalytics.topWasted||[])[0]?.name||'—';
      const kpiValues=[`₹${(wastageAnalytics.totalCost||0).toLocaleString()}`,wastageAnalytics.totalEntries||0,`${wastagePct}%`,topWastedItem];
      const kpiColors=[PINK,GOLD,Number(wastagePct)>3?PINK:Number(wastagePct)>1?AMBER:GREEN,AMBER];
      kpiLabels.forEach((label,i)=>{
        const col=String.fromCharCode(65+i*2);
        ws[`${col}5`]={v:label,t:'s',s:kpiLabelStyle()};
        ws[`${col}6`]={v:kpiValues[i],t:'s',s:kpiStyle(kpiColors[i])};
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:4,c:i*2},e:{r:4,c:i*2+1}});
        ws['!merges'].push({s:{r:5,c:i*2},e:{r:5,c:i*2+1}});
      });

      // Top wasted items table
      XLSX.utils.sheet_add_aoa(ws,[[''],['TOP WASTED INGREDIENTS','','','']],{origin:'A8'});
      styleCell(ws,'A9',hdrStyle(DARK,PINK,true,10));
      if (!ws['!merges']) ws['!merges']=[];
      ws['!merges'].push({s:{r:8,c:0},e:{r:8,c:3}});
      const wasteHeaders=['Rank','Ingredient','Entries','Cost Lost (₹)'];
      XLSX.utils.sheet_add_aoa(ws,[wasteHeaders],{origin:'A10'});
      wasteHeaders.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:9,c:ci}),hdrStyle(MID,PINK)));
      (wastageAnalytics.topWasted||[]).forEach((item,ri)=>{
        const altBg=ri%2===0?'0D0D0D':'111111';
        const row=[ri+1,item.name,item.count,item.cost||0];
        row.forEach((val,ci)=>{
          const addr=XLSX.utils.encode_cell({r:10+ri,c:ci});
          if (ci===0) ws[addr]={v:val,t:'n',s:cellStyle(false,'555555',altBg,'center')};
          else if (ci===1) ws[addr]={v:val,t:'s',s:cellStyle(ri===0,ri===0?PINK:WHITE,altBg)};
          else if (ci===2) ws[addr]={v:val,t:'n',s:{...numFmt(false,GOLD),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else ws[addr]={v:val,t:'n',s:{...numFmt(true,ri===0?PINK:WHITE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
        });
      });

      // By reason breakdown
      const byReasonStart=(wastageAnalytics.topWasted||[]).length+12;
      XLSX.utils.sheet_add_aoa(ws,[[''],['WASTAGE BY REASON','','','']],{origin:`A${byReasonStart}`});
      styleCell(ws,`A${byReasonStart+1}`,hdrStyle(DARK,AMBER,true,10));
      if (!ws['!merges']) ws['!merges']=[];
      ws['!merges'].push({s:{r:byReasonStart,c:0},e:{r:byReasonStart,c:3}});
      const reasonHeaders=['Reason','Entries','% of Total','Cost Lost (₹)'];
      XLSX.utils.sheet_add_aoa(ws,[reasonHeaders],{origin:`A${byReasonStart+2}`});
      reasonHeaders.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:byReasonStart+1,c:ci}),hdrStyle(MID,AMBER)));
      const totalEntries=wastageAnalytics.totalEntries||1;
      Object.entries(wastageAnalytics.byReason||{}).sort((a,b)=>b[1].cost-a[1].cost).forEach(([reason,data],ri)=>{
        const altBg=ri%2===0?'0D0D0D':'111111';
        const pct=Math.round((data.count/totalEntries)*100);
        const row=[reason,data.count,`${pct}%`,data.cost||0];
        row.forEach((val,ci)=>{
          const addr=XLSX.utils.encode_cell({r:byReasonStart+2+ri,c:ci});
          if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(false,WHITE,altBg)};
          else if (ci===1) ws[addr]={v:val,t:'n',s:{...numFmt(false,GOLD),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===2) ws[addr]={v:val,t:'s',s:cellStyle(false,AMBER,altBg,'center')};
          else ws[addr]={v:val,t:'n',s:{...numFmt(true,PINK),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
        });
      });

      // Daily trend
      const dailyStart=byReasonStart+2+Object.keys(wastageAnalytics.byReason||{}).length+2;
      if ((wastageAnalytics.dailyTrend||[]).length>0) {
        XLSX.utils.sheet_add_aoa(ws,[[''],['DAILY WASTAGE COST TREND','','','']],{origin:`A${dailyStart}`});
        styleCell(ws,`A${dailyStart+1}`,hdrStyle(DARK,PINK,true,10));
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:dailyStart,c:0},e:{r:dailyStart,c:3}});
        const dtHeaders=['Date','Entries','Cost (₹)','Trend Bar'];
        XLSX.utils.sheet_add_aoa(ws,[dtHeaders],{origin:`A${dailyStart+2}`});
        dtHeaders.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:dailyStart+1,c:ci}),hdrStyle(MID,PINK)));
        const maxCost=Math.max(...wastageAnalytics.dailyTrend.map(d=>d.cost),1);
        wastageAnalytics.dailyTrend.forEach((d,ri)=>{
          const altBg=ri%2===0?'0D0D0D':'111111';
          const barLen=Math.round((d.cost/maxCost)*20);
          const bar='█'.repeat(barLen)+'░'.repeat(20-barLen);
          const row=[d.date,d.count,d.cost,bar];
          row.forEach((val,ci)=>{
            const addr=XLSX.utils.encode_cell({r:dailyStart+2+ri,c:ci});
            if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(false,'888888',altBg)};
            else if (ci===1) ws[addr]={v:val,t:'n',s:{...numFmt(false,GOLD),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
            else if (ci===2) ws[addr]={v:val,t:'n',s:{...numFmt(true,d.cost>0?PINK:GREEN),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
            else ws[addr]={v:val,t:'s',s:{font:{name:'Consolas',sz:7,color:{rgb:PINK}},fill:{patternType:'solid',fgColor:{rgb:altBg}},alignment:{horizontal:'left',vertical:'center'}}};
          });
        });
      }

      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:dailyStart+2+(wastageAnalytics.dailyTrend||[]).length+4,c:7}});
      ws['!cols']=[26,12,12,22,12,12,12,12].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'Wastage');
    }

    // ══════════════════════════════════
    // SHEET 6: ★ NEW — EXTRA ITEMS
    // ══════════════════════════════════
    if (extraAnalytics && (extraAnalytics.totalSold||0) > 0) {
      const ws = {};
      addTitleBlock(ws,`${tenantConfig?.name||tenantId} — EXTRA ITEMS REVENUE`,'Supplementary catalog — cold drinks, snacks, ice cream, etc.',periodLabel);

      const kpiLabels=['TOTAL REVENUE','TOTAL COST','GROSS PROFIT','UNITS SOLD'];
      const kpiValues=[`₹${(extraAnalytics.totalRevenue||0).toLocaleString()}`,`₹${(extraAnalytics.totalCost||0).toLocaleString()}`,`₹${(extraAnalytics.totalProfit||0).toLocaleString()}`,extraAnalytics.totalSold||0];
      const kpiColors=[GREEN,AMBER,(extraAnalytics.totalProfit||0)>0?GREEN:RED,GOLD];
      kpiLabels.forEach((label,i)=>{
        const col=String.fromCharCode(65+i*2);
        ws[`${col}5`]={v:label,t:'s',s:kpiLabelStyle()};
        ws[`${col}6`]={v:kpiValues[i],t:'s',s:kpiStyle(kpiColors[i])};
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:4,c:i*2},e:{r:4,c:i*2+1}});
        ws['!merges'].push({s:{r:5,c:i*2},e:{r:5,c:i*2+1}});
      });

      const headers=['Item','Category','Sell ₹','Margin %','Units Sold','Revenue (₹)','Cost (₹)','Profit (₹)','P&L'];
      XLSX.utils.sheet_add_aoa(ws,[[''],headers],{origin:'A8'});
      headers.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:8,c:ci}),hdrStyle()));

      const sortedExtras=(extraAnalytics.items||[]).filter(i=>i.totalSold>0).sort((a,b)=>b.profit-a.profit);
      sortedExtras.forEach((item,ri)=>{
        const altBg=ri%2===0?'0D0D0D':'111111';
        const profitColor=(item.profit||0)>0?GREEN:RED;
        const marginColor=(item.margin||0)>40?GREEN:AMBER;
        const row=[item.name,item.category,item.price,`${item.margin||0}%`,item.totalSold,item.revenue||0,Math.round((item.revenue||0)-(item.profit||0)),item.profit||0,(item.profit||0)>0?'PROFIT':'LOSS'];
        row.forEach((val,ci)=>{
          const addr=XLSX.utils.encode_cell({r:9+ri,c:ci});
          if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(true,WHITE,altBg)};
          else if (ci===1) ws[addr]={v:val,t:'s',s:cellStyle(false,'666666',altBg)};
          else if (ci===2) ws[addr]={v:val,t:'n',s:{...numFmt(false,GOLD),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===3) ws[addr]={v:val,t:'s',s:cellStyle(true,marginColor,altBg,'center')};
          else if (ci===4) ws[addr]={v:val,t:'n',s:{...numFmt(false,WHITE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if ([5,6,7].includes(ci)) ws[addr]={v:val,t:'n',s:{...numFmt(ci===7,ci===7?profitColor:ci===5?GREEN:AMBER),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else ws[addr]={v:val,t:'s',s:statusStyle(val==='PROFIT')};
        });
      });

      // Totals row
      const totRow=sortedExtras.length+10;
      const totData=['TOTALS','','',' ',sortedExtras.reduce((a,i)=>a+i.totalSold,0),extraAnalytics.totalRevenue||0,Math.round((extraAnalytics.totalRevenue||0)-(extraAnalytics.totalProfit||0)),extraAnalytics.totalProfit||0,''];
      XLSX.utils.sheet_add_aoa(ws,[totData],{origin:`A${totRow}`});
      totData.forEach((val,ci)=>{
        const addr=XLSX.utils.encode_cell({r:totRow-1,c:ci});
        ws[addr]={v:val,t:ci===0?'s':typeof val==='number'?'n':'s',s:ci===0?hdrStyle(DARK,GOLD,true):{...numFmt(true,ci===7?(extraAnalytics.totalProfit||0)>0?GREEN:RED:GREEN),fill:{patternType:'solid',fgColor:{rgb:DARK}}}};
      });

      // Category breakdown
      if (Object.keys(extraAnalytics.byCategory||{}).length>1) {
        const catStart=totRow+2;
        XLSX.utils.sheet_add_aoa(ws,[['CATEGORY BREAKDOWN','','','']],{origin:`A${catStart}`});
        styleCell(ws,`A${catStart}`,hdrStyle(DARK,GOLD,true,10));
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:catStart-1,c:0},e:{r:catStart-1,c:3}});
        const catHeaders=['Category','Units Sold','Revenue (₹)','Profit (₹)'];
        XLSX.utils.sheet_add_aoa(ws,[catHeaders],{origin:`A${catStart+1}`});
        catHeaders.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:catStart,c:ci}),hdrStyle(MID,GOLD)));
        Object.entries(extraAnalytics.byCategory).forEach(([cat,data],ri)=>{
          const altBg=ri%2===0?'0D0D0D':'111111';
          const row=[cat,data.sold,data.revenue||0,data.profit||0];
          row.forEach((val,ci)=>{
            const addr=XLSX.utils.encode_cell({r:catStart+1+ri,c:ci});
            if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(true,GOLD,altBg)};
            else ws[addr]={v:val,t:'n',s:{...numFmt(ci===3,(data.profit||0)>0?GREEN:AMBER),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          });
        });
      }

      // Dead stock callout
      const deadExtras=(extraAnalytics.items||[]).filter(i=>!i.totalSold||i.totalSold===0);
      if (deadExtras.length>0) {
        const deadStart=totRow+Object.keys(extraAnalytics.byCategory||{}).length+5;
        XLSX.utils.sheet_add_aoa(ws,[[`DEAD STOCK — ${deadExtras.length} ITEMS WITH ZERO SALES`,'','','']],{origin:`A${deadStart}`});
        styleCell(ws,`A${deadStart}`,hdrStyle(DARK,RED,true,10));
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:deadStart-1,c:0},e:{r:deadStart-1,c:3}});
        XLSX.utils.sheet_add_aoa(ws,[['Item Name','Category','Sell ₹','']],{origin:`A${deadStart+1}`});
        deadExtras.forEach((item,ri)=>{
          const altBg=ri%2===0?'0D0D0D':'111111';
          XLSX.utils.sheet_add_aoa(ws,[[item.name,item.category||'—',item.price||0,'']],{origin:`A${deadStart+2+ri}`});
          ['A','B','C'].forEach((col,ci)=>styleCell(ws,`${col}${deadStart+2+ri}`,ci===2?{...numFmt(false,RED),fill:{patternType:'solid',fgColor:{rgb:altBg}}}:cellStyle(false,ci===0?WHITE:'666666',altBg)));
        });
      }

      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:totRow+50,c:8}});
      ws['!cols']=[24,16,10,12,12,14,12,14,10].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'Extra Items');
    }

    // ══════════════════════════════════
    // SHEET 7: ★ NEW — WAITLIST & COUNTER
    // ══════════════════════════════════
    if (waitlistAnalytics) {
      const ws = {};
      addTitleBlock(ws,`${tenantConfig?.name||tenantId} — WAITLIST & COUNTER ANALYTICS`,`Counter queue performance — ${waitlistAnalytics.month?.monthLabel||periodLabel}`,todayStr);

      const m=waitlistAnalytics.month||{};
      const kpiLabels=['CONVERSION RATE','AVG WAIT TIME','PRE-ORDER REVENUE','NOTIF DELIVERED'];
      const kpiValues=[`${m.conversionPct||0}%`,`${m.avgWaitMin||0} min`,`₹${(m.preOrderRevenue||0).toLocaleString()}`,`${m.notifDeliveredPct||0}%`];
      const kpiColors=[
        (m.conversionPct||0)>70?GREEN:(m.conversionPct||0)>50?GOLD:AMBER,
        (m.avgWaitMin||0)<15?GREEN:(m.avgWaitMin||0)<25?GOLD:RED,
        GREEN, BLUE
      ];
      kpiLabels.forEach((label,i)=>{
        const col=String.fromCharCode(65+i*2);
        ws[`${col}5`]={v:label,t:'s',s:kpiLabelStyle()};
        ws[`${col}6`]={v:kpiValues[i],t:'s',s:kpiStyle(kpiColors[i])};
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:4,c:i*2},e:{r:4,c:i*2+1}});
        ws['!merges'].push({s:{r:5,c:i*2},e:{r:5,c:i*2+1}});
      });

      // Summary table
      const total=m.total||0;
      const walked=Math.max(0,total-((m.seated||0)+(m.pickupSettled||0)));
      const noShowPct=total>0?Math.round((walked/total)*100):0;
      const summaryData=[
        ['MONTHLY SUMMARY',''],
        ['Total Groups',m.total||0],
        ['Dine-In Waitlist',m.dineIn||0],
        ['Pickup / Takeaway',m.pickup||0],
        ['Seated (Dine-In)',m.seated||0],
        ['Pickup Settled',m.pickupSettled||0],
        ['No-Show / Walk-Away',walked],
        ['No-Show Rate',`${noShowPct}%`],
        ['Repeat Waitlist Customers',m.repeatGroups||0],
        ['Pre-Order Revenue',`₹${(m.preOrderRevenue||0).toLocaleString()}`],
        ['Avg Wait Time',`${m.avgWaitMin||0} min`],
        ['Conversion Rate',`${m.conversionPct||0}%`],
        ['Notif Delivered',`${m.notifDeliveredPct||0}%`],
      ];
      XLSX.utils.sheet_add_aoa(ws,summaryData,{origin:'A8'});
      styleCell(ws,'A8',hdrStyle(DARK,GOLD,true,10));
      styleCell(ws,'B8',hdrStyle(DARK,GOLD,true,10));
      summaryData.slice(1).forEach((row,ri)=>{
        const r=9+ri, altBg=ri%2===0?'0D0D0D':'111111';
        ws[`A${r}`]={v:row[0],t:'s',s:cellStyle(false,'888888',altBg)};
        const isRed=row[0].includes('No-Show')&&noShowPct>20;
        const isGreen=row[0]==='Conversion Rate'&&(m.conversionPct||0)>70;
        ws[`B${r}`]={v:row[1],t:typeof row[1]==='number'?'n':'s',s:cellStyle(true,isRed?RED:isGreen?GREEN:WHITE,altBg,'right')};
      });

      // Today's stats
      const todayStart=8+summaryData.length+1;
      const t2=waitlistAnalytics.today||{};
      const todayData=[
        ['TODAY\'S COUNTER',''],
        ['Groups Today',t2.total||0],
        ['Seated Today',t2.seated||0],
        ['Pickup Today',t2.pickup||0],
        ['Still Waiting',t2.waiting||0],
        ['Walk-Aways / No-Show',t2.walked||0],
      ];
      XLSX.utils.sheet_add_aoa(ws,todayData,{origin:`A${todayStart}`});
      styleCell(ws,`A${todayStart}`,hdrStyle(DARK,BLUE,true,10));
      styleCell(ws,`B${todayStart}`,hdrStyle(DARK,BLUE,true,10));
      todayData.slice(1).forEach((row,ri)=>{
        const r=todayStart+1+ri, altBg=ri%2===0?'0D0D0D':'111111';
        ws[`A${r}`]={v:row[0],t:'s',s:cellStyle(false,'888888',altBg)};
        ws[`B${r}`]={v:row[1],t:'n',s:{...numFmt(true,row[0].includes('No-Show')&&(t2.walked||0)>0?RED:GREEN),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
      });

      // Party size distribution
      if (Object.keys(m.partySizes||{}).length>0) {
        const psStart=todayStart+todayData.length+1;
        XLSX.utils.sheet_add_aoa(ws,[['PARTY SIZE DISTRIBUTION','','']],{origin:`A${psStart}`});
        styleCell(ws,`A${psStart}`,hdrStyle(DARK,GOLD,true,10));
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:psStart-1,c:0},e:{r:psStart-1,c:2}});
        XLSX.utils.sheet_add_aoa(ws,[['Party Size','Groups','% of Total']],{origin:`A${psStart+1}`});
        ['A','B','C'].forEach((col,ci)=>styleCell(ws,`${col}${psStart+1}`,hdrStyle(MID,GOLD)));
        const totalGroups=Object.values(m.partySizes||{}).reduce((a,b)=>a+b,0)||1;
        Object.entries(m.partySizes||{}).forEach(([size,count],ri)=>{
          const altBg=ri%2===0?'0D0D0D':'111111';
          const pct=Math.round((count/totalGroups)*100);
          ws[`A${psStart+2+ri}`]={v:size,t:'s',s:cellStyle(false,GOLD,altBg,'center')};
          ws[`B${psStart+2+ri}`]={v:count,t:'n',s:{...numFmt(true,WHITE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          ws[`C${psStart+2+ri}`]={v:`${pct}%`,t:'s',s:cellStyle(false,AMBER,altBg,'center')};
        });
      }

      // Daily footfall trend
      if ((waitlistAnalytics.dailyTrend||[]).length>0) {
        const ftStart=todayStart+todayData.length+Object.keys(m.partySizes||{}).length+4;
        XLSX.utils.sheet_add_aoa(ws,[['DAILY FOOTFALL TREND','','','','']],{origin:`A${ftStart}`});
        styleCell(ws,`A${ftStart}`,hdrStyle(DARK,GOLD,true,10));
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:ftStart-1,c:0},e:{r:ftStart-1,c:4}});
        const ftHeaders=['Date','Total Groups','Seated','Pickup','Walk-Aways'];
        XLSX.utils.sheet_add_aoa(ws,[ftHeaders],{origin:`A${ftStart+1}`});
        ftHeaders.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:ftStart,c:ci}),hdrStyle(MID,GOLD)));
        waitlistAnalytics.dailyTrend.forEach((d,ri)=>{
          const altBg=ri%2===0?'0D0D0D':'111111';
          const row=[d.date,d.total,d.seated,d.pickup,d.walked];
          row.forEach((val,ci)=>{
            const addr=XLSX.utils.encode_cell({r:ftStart+1+ri,c:ci});
            if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(false,'888888',altBg)};
            else ws[addr]={v:val,t:'n',s:{...numFmt(false,ci===4?(d.walked||0)>0?RED:GREEN:WHITE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          });
        });
      }

      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:500,c:7}});
      ws['!cols']=[28,14,14,14,14,14,14,14].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'Waitlist & Counter');
    }

    // ══════════════════════════════════
    // SHEET 8: STAFF EFFICIENCY (was Sheet 4)
    // ══════════════════════════════════
    if (staffEfficiency.length > 0) {
      const ws = {};
      const monthStr = exportMonthStr;
      addTitleBlock(ws,`${tenantConfig?.name||tenantId} — STAFF PERFORMANCE`,`Workforce analytics for ${viewDate.toLocaleString('default',{month:'long',year:'numeric'})}`,todayStr);

      const totalHrAll=staffEfficiency.reduce((a,s)=>a+(s.totalHours||0),0);
      const paidCount=staffEfficiency.filter(s=>{const rec=monthlySalaryRecords.find(r=>r.staffId?.toString()===s._id?.toString()&&r.monthStr===monthStr);return (rec?.status||s.salaryStatus)==='Paid';}).length;
      const pendingPayroll=filteredStaff.reduce((acc,m)=>{const rec=monthlySalaryRecords.find(r=>r.staffId?.toString()===m._id?.toString()&&r.monthStr===monthStr);return (rec?.status||'Unpaid')==='Paid'?acc:acc+(Number(rec?.baseSalary||m.baseSalary)||0);},0);

      const kpiLabels=['TOTAL STAFF','TOTAL HOURS','SALARY PAID','PENDING PAYROLL'];
      const kpiValues=[staffEfficiency.length,`${totalHrAll.toFixed(1)}h`,paidCount,`₹${pendingPayroll.toLocaleString()}`];
      const kpiCols=[GREEN,BLUE,GREEN,pendingPayroll>0?AMBER:GREEN];
      kpiLabels.forEach((label,i)=>{
        const col=String.fromCharCode(65+i*2);
        ws[`${col}5`]={v:label,t:'s',s:kpiLabelStyle()};
        ws[`${col}6`]={v:kpiValues[i],t:'s',s:kpiStyle(kpiCols[i])};
        if (!ws['!merges']) ws['!merges']=[];
        ws['!merges'].push({s:{r:4,c:i*2},e:{r:4,c:i*2+1}});
        ws['!merges'].push({s:{r:5,c:i*2},e:{r:5,c:i*2+1}});
      });

      const headers=['Name','Role','Shift','Days Present','Hours Logged','Rev/Hour (₹)','Base Salary (₹)','Salary Status','Efficiency Score'];
      XLSX.utils.sheet_add_aoa(ws,[[''],headers],{origin:'A8'});
      headers.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:8,c:ci}),hdrStyle()));

      staffEfficiency.forEach((s,ri)=>{
        const rec=monthlySalaryRecords.find(r=>r.staffId?.toString()===s._id?.toString()&&r.monthStr===monthStr);
        const salStatus=rec?.status||s.salaryStatus||'Unpaid';
        const isPaid=salStatus==='Paid';
        const effScore=s.totalHours>0?Math.min(100,Math.round((s.daysPresent/26)*100)):0;
        const altBg=ri%2===0?'0D0D0D':'111111';
        const row=[s.name,s.role,s.shiftType||'Day Shift',s.daysPresent,s.totalHours,s.revenuePerHour,rec?.baseSalary||s.baseSalary,salStatus,`${effScore}%`];
        row.forEach((val,ci)=>{
          const addr=XLSX.utils.encode_cell({r:9+ri,c:ci});
          if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(true,WHITE,altBg)};
          else if (ci===1) ws[addr]={v:val,t:'s',s:cellStyle(false,GOLD,altBg)};
          else if (ci===2) ws[addr]={v:val,t:'s',s:cellStyle(false,'666666',altBg,'center')};
          else if (ci===3) ws[addr]={v:val,t:'n',s:{...numFmt(true,s.daysPresent>=20?GREEN:s.daysPresent>=10?AMBER:RED),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===4) ws[addr]={v:val,t:'n',s:{...numFmt(false,BLUE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===5) ws[addr]={v:val,t:'n',s:{...numFmt(true,val>0?GREEN:'444444'),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===6) ws[addr]={v:val,t:'n',s:{...numFmt(false,WHITE),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if (ci===7) ws[addr]={v:val,t:'s',s:statusStyle(isPaid)};
          else ws[addr]={v:val,t:'s',s:cellStyle(true,effScore>=80?GREEN:effScore>=50?GOLD:RED,altBg,'center')};
        });
      });

      const lastRow=staffEfficiency.length+10;
      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:lastRow,c:8}});
      ws['!cols']=[20,12,12,12,12,14,14,14,14].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'Staff');
    }

    // INSERT DIRECTLY ABOVE IT:
    // ══════════════════════════════════
    // SHEET ★ — AGGREGATOR REVENUE (Swiggy/Zomato) — only if enabled
    // ══════════════════════════════════
    if (aggregatorAnalytics?.enabled && (aggregatorAnalytics.swiggy || aggregatorAnalytics.zomato)) {
      const ws = {};
      addTitleBlock(ws, `${tenantConfig?.name || tenantId} — AGGREGATOR REVENUE`, `Swiggy & Zomato orders via Dyno — ${periodLabel}`, todayStr);

      const combinedRev = aggregatorAnalytics.combinedRevenue || 0;
      const swiggyRev = aggregatorAnalytics.swiggy?.revenue || 0;
      const zomatoRev = aggregatorAnalytics.zomato?.revenue || 0;

      const kpiLabels = ['COMBINED REVENUE', 'SWIGGY ORDERS', 'ZOMATO ORDERS', 'COMBINED ORDERS'];
      const kpiValues = [
        `₹${combinedRev.toLocaleString()}`,
        aggregatorAnalytics.swiggy?.orderCount || 0,
        aggregatorAnalytics.zomato?.orderCount || 0,
        (aggregatorAnalytics.swiggy?.orderCount || 0) + (aggregatorAnalytics.zomato?.orderCount || 0)
      ];
      const kpiColors = [GREEN, 'F97316', 'EF4444', GOLD];
      kpiLabels.forEach((label, i) => {
        const col = String.fromCharCode(65 + i * 2);
        ws[`${col}5`] = { v: label, t: 's', s: kpiLabelStyle() };
        ws[`${col}6`] = { v: kpiValues[i], t: typeof kpiValues[i] === 'number' ? 'n' : 's', s: kpiStyle(kpiColors[i]) };
        if (!ws['!merges']) ws['!merges'] = [];
        ws['!merges'].push({ s: { r: 4, c: i * 2 }, e: { r: 4, c: i * 2 + 1 } });
        ws['!merges'].push({ s: { r: 5, c: i * 2 }, e: { r: 5, c: i * 2 + 1 } });
      });

      let cursorRow = 9;

      // Per-platform summary block
      const platforms = [
        { key: 'swiggy', label: 'SWIGGY', color: 'F97316', data: aggregatorAnalytics.swiggy },
        { key: 'zomato', label: 'ZOMATO', color: 'EF4444', data: aggregatorAnalytics.zomato },
      ].filter(p => p.data);

      platforms.forEach(p => {
        XLSX.utils.sheet_add_aoa(ws, [[`${p.label} SUMMARY`, '', '', '']], { origin: `A${cursorRow}` });
        styleCell(ws, `A${cursorRow}`, hdrStyle(DARK, p.color, true, 11));
        if (!ws['!merges']) ws['!merges'] = [];
        ws['!merges'].push({ s: { r: cursorRow - 1, c: 0 }, e: { r: cursorRow - 1, c: 3 } });
        cursorRow += 1;

        const rows = [
          ['Total Revenue', `₹${(p.data.revenue || 0).toLocaleString()}`],
          ['Total Orders', p.data.orderCount || 0],
          ['Avg Order Value', `₹${p.data.avgOrderValue || 0}`],
          ['Rejected Orders', p.data.rejectedCount || 0],
        ];
        rows.forEach((row, ri) => {
          const r = cursorRow + ri;
          const altBg = ri % 2 === 0 ? '0D0D0D' : '111111';
          ws[`A${r}`] = { v: row[0], t: 's', s: cellStyle(false, '888888', altBg) };
          ws[`B${r}`] = { v: row[1], t: typeof row[1] === 'number' ? 'n' : 's', s: cellStyle(true, p.color, altBg, 'right') };
        });
        cursorRow += rows.length + 1;

        // Top items for this platform
        if ((p.data.topItems || []).length > 0) {
          XLSX.utils.sheet_add_aoa(ws, [['Top Item', 'Qty Sold', 'Revenue (₹)', '']], { origin: `A${cursorRow}` });
          ['A', 'B', 'C'].forEach(col => styleCell(ws, `${col}${cursorRow}`, hdrStyle(MID, p.color)));
          cursorRow += 1;
          p.data.topItems.forEach((it, ri) => {
            const altBg = ri % 2 === 0 ? '0D0D0D' : '111111';
            ws[`A${cursorRow}`] = { v: it.name, t: 's', s: cellStyle(true, WHITE, altBg) };
            ws[`B${cursorRow}`] = { v: it.qty, t: 'n', s: { ...numFmt(false, GOLD), fill: { patternType: 'solid', fgColor: { rgb: altBg } } } };
            ws[`C${cursorRow}`] = { v: Math.round(it.revenue), t: 'n', s: { ...numFmt(true, GREEN), fill: { patternType: 'solid', fgColor: { rgb: altBg } } } };
            cursorRow += 1;
          });
        }
        cursorRow += 2;
      });

      ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: cursorRow + 2, c: 7 } });
      ws['!cols'] = [26, 16, 16, 14, 14, 14, 14, 14].map(w => ({ wch: w }));
      XLSX.utils.book_append_sheet(wb, ws, 'Aggregators');
    }
    // ══════════════════════════════════
    // SHEET 9: INVENTORY SNAPSHOT (was Sheet 5)
    // ══════════════════════════════════
    if (inventory.length > 0) {
      const ws = {};
      addTitleBlock(ws,`${tenantConfig?.name||tenantId} — INVENTORY SNAPSHOT`,'Current stock levels and WAC at time of export',todayStr);
      const headers=['Ingredient','Unit','Stock','Threshold','WAC (₹)','Last Buy (₹)','Value (₹)','Status'];
      XLSX.utils.sheet_add_aoa(ws,[[''],headers],{origin:'A5'});
      headers.forEach((_,ci)=>styleCell(ws,XLSX.utils.encode_cell({r:5,c:ci}),hdrStyle()));
      inventory.forEach((item,ri)=>{
        const isLow=item.currentStock<=item.minThreshold;
        const wac=item.weightedAvgCost||item.costPrice||0;
        const last=item.lastPurchasePrice||wac;
        const altBg=ri%2===0?'0D0D0D':'111111';
        const row=[item.itemName,item.unit,item.currentStock,item.minThreshold,wac.toFixed(2),last.toFixed(2),Math.max(0,Math.round(item.currentStock*wac)),isLow?'⚠ LOW':'✓ OK'];
        row.forEach((val,ci)=>{
          const addr=XLSX.utils.encode_cell({r:6+ri,c:ci});
          if (ci===0) ws[addr]={v:val,t:'s',s:cellStyle(true,WHITE,altBg)};
          else if (ci===1) ws[addr]={v:val,t:'s',s:cellStyle(false,'666666',altBg,'center')};
          else if ([2,3].includes(ci)) ws[addr]={v:val,t:'n',s:{...numFmt(false,ci===2&&isLow?RED:GOLD),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else if ([4,5].includes(ci)) ws[addr]={v:val,t:'s',s:cellStyle(false,'888888',altBg,'right')};
          else if (ci===6) ws[addr]={v:val,t:'n',s:{...numFmt(true,GREEN),fill:{patternType:'solid',fgColor:{rgb:altBg}}}};
          else ws[addr]={v:val,t:'s',s:statusStyle(!isLow)};
        });
      });
      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:inventory.length+7,c:7}});
      ws['!cols']=[22,8,12,12,12,12,14,12].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'Stock');
    }


    // ══════════════════════════════════
    // SHEET 10: ★ GST INVOICE REGISTER
    // Required for GSTR-1 filing
    // ══════════════════════════════════
    {
      const ws = {};
      addTitleBlock(
        ws,
        `${tenantConfig?.name || tenantId} — GST INVOICE REGISTER`,
        `All tax invoices for ${periodLabel} · SAC 996331 · GST @ ${Math.round(_totalGstPct * 1000) / 10}%`,
        todayStr
      );

      // KPIs
      const gstTotalRev   = filteredData.reduce((a, b) => a + (b.revenue || 0), 0);
const gstTaxable    = gstTotalRev / (1 + _totalGstPct);
const gstCGST       = gstTaxable * _cgstPct;
const gstSGST       = gstTaxable * _sgstPct;
      const gstTotalTax   = gstCGST + gstSGST;

      const kpiLabels = ['TAXABLE VALUE', `CGST @ ${(_cgstPct*100).toFixed(2).replace(/\.00$/, '')}%`, `SGST @ ${(_sgstPct*100).toFixed(2).replace(/\.00$/, '')}%`, 'TOTAL GST'];
      const kpiValues = [
        `₹${Math.round(gstTaxable).toLocaleString()}`,
        `₹${Math.round(gstCGST).toLocaleString()}`,
        `₹${Math.round(gstSGST).toLocaleString()}`,
        `₹${Math.round(gstTotalTax).toLocaleString()}`
      ];
      const kpiColors = [WHITE, GOLD, GOLD, GREEN];
      kpiLabels.forEach((label, i) => {
        const col = String.fromCharCode(65 + i * 2);
        ws[`${col}5`] = { v: label, t: 's', s: kpiLabelStyle() };
        ws[`${col}6`] = { v: kpiValues[i], t: 's', s: kpiStyle(kpiColors[i]) };
        if (!ws['!merges']) ws['!merges'] = [];
        ws['!merges'].push({ s: { r: 4, c: i * 2 }, e: { r: 4, c: i * 2 + 1 } });
        ws['!merges'].push({ s: { r: 5, c: i * 2 }, e: { r: 5, c: i * 2 + 1 } });
      });

      // Invoice summary by date (B2C aggregate — suitable for GSTR-3B)
      const headers = [
        'Date', 'Bill Count', 'Gross Revenue (₹)',
        'Taxable Value (₹)', `CGST ${(_cgstPct*100).toFixed(2).replace(/\.00$/, '')}% (₹)`, `SGST ${(_sgstPct*100).toFixed(2).replace(/\.00$/, '')}% (₹)`,
        'Total Tax (₹)', 'Cash (₹)', 'UPI (₹)', 'Card (₹)'
      ];
      XLSX.utils.sheet_add_aoa(ws, [[''], ['B2C OUTWARD SUPPLY SUMMARY (GSTR-3B TABLE 3.1)','','','','','','','','',''], headers], { origin: 'A8' });
      styleCell(ws, 'A9', hdrStyle(DARK, GOLD, true, 10));
      if (!ws['!merges']) ws['!merges'] = [];
      ws['!merges'].push({ s: { r: 8, c: 0 }, e: { r: 8, c: 9 } });
      headers.forEach((_, ci) => styleCell(ws, XLSX.utils.encode_cell({ r: 9, c: ci }), hdrStyle()));

      filteredData.forEach((d, ri) => {
const taxable  = (d.revenue || 0) / (1 + _totalGstPct);
const cgst     = taxable * _cgstPct;
const sgst     = taxable * _sgstPct;
        const altBg    = ri % 2 === 0 ? '0D0D0D' : '111111';
        const row = [
          d._id,
          d.count || 0,
          d.revenue || 0,
          Math.round(taxable),
          Math.round(cgst),
          Math.round(sgst),
          Math.round(cgst + sgst),
          d.cash || 0,
          d.upi || 0,
          d.card || 0
        ];
        row.forEach((val, ci) => {
          const addr = XLSX.utils.encode_cell({ r: 10 + ri, c: ci });
          if (ci === 0) ws[addr] = { v: val, t: 's', s: cellStyle(false, '888888', altBg) };
          else ws[addr] = { v: val, t: 'n', s: { ...numFmt(false, ci === 6 ? GREEN : ci >= 7 ? GOLD : WHITE), fill: { patternType: 'solid', fgColor: { rgb: altBg } } } };
        });
      });

      // Totals row
      const totRow = filteredData.length + 11;
      const totData = [
        'PERIOD TOTALS',
        filteredData.reduce((a, b) => a + (b.count || 0), 0),
        gstTotalRev,
        Math.round(gstTaxable),
        Math.round(gstCGST),
        Math.round(gstSGST),
        Math.round(gstTotalTax),
        filteredData.reduce((a, b) => a + (b.cash || 0), 0),
        filteredData.reduce((a, b) => a + (b.upi || 0), 0),
        filteredData.reduce((a, b) => a + (b.card || 0), 0),
      ];
      XLSX.utils.sheet_add_aoa(ws, [totData], { origin: `A${totRow}` });
      totData.forEach((val, ci) => {
        const addr = XLSX.utils.encode_cell({ r: totRow - 1, c: ci });
        ws[addr] = {
          v: val, t: ci === 0 ? 's' : 'n',
          s: ci === 0
            ? hdrStyle(DARK, GOLD, true)
            : { ...numFmt(true, ci === 6 ? GREEN : GOLD), fill: { patternType: 'solid', fgColor: { rgb: DARK } } }
        };
      });

      // GSTR-3B Ready Summary block
      const gstrStart = totRow + 3;
      const gstrData = [
        ['GSTR-3B READY SUMMARY (Table 3.1a)', ''],
        ['Nature of Supply', 'B2C (Intra-State Restaurant Services)'],
        ['SAC Code', '996331'],
        ['GST Rate', `${(_totalGstPct * 100).toFixed(2).replace(/\.00$/, '')}%`],
        ['Total Taxable Value (₹)', Math.round(gstTaxable)],
        ['Total CGST (₹)', Math.round(gstCGST)],
        ['Total SGST (₹)', Math.round(gstSGST)],
        ['Total Tax Liability (₹)', Math.round(gstTotalTax)],
        ['Gross Revenue incl. Tax (₹)', Math.round(gstTotalRev)],
        ['Period', periodLabel],
        ['GSTIN', tenantConfig?.gstin || 'PENDING'],
        ['', ''],
        ['NOTE', 'This register is for reference. File via GST portal or CA verification.'],
      ];
      XLSX.utils.sheet_add_aoa(ws, gstrData, { origin: `A${gstrStart}` });
      styleCell(ws, `A${gstrStart}`, hdrStyle(DARK, GREEN, true, 11));
      if (!ws['!merges']) ws['!merges'] = [];
      ws['!merges'].push({ s: { r: gstrStart - 1, c: 0 }, e: { r: gstrStart - 1, c: 1 } });
      gstrData.slice(1).forEach((row, ri) => {
        const r = gstrStart + 1 + ri;
        const altBg = ri % 2 === 0 ? '0D0D0D' : '111111';
        ws[`A${r}`] = { v: row[0], t: 's', s: cellStyle(false, '888888', altBg) };
        ws[`B${r}`] = {
          v: row[1], t: typeof row[1] === 'number' ? 'n' : 's',
          s: typeof row[1] === 'number'
            ? { ...numFmt(true, GREEN), fill: { patternType: 'solid', fgColor: { rgb: altBg } } }
            : cellStyle(true, row[0] === 'NOTE' ? AMBER : WHITE, altBg, 'right')
        };
      });

// ── HSN / SAC SUMMARY BLOCK ──
      const hsnStart = gstrStart + gstrData.length + 3;
      const hsnData = [
        ['HSN / SAC SUMMARY (GSTR-1 TABLE 12)', '', '', '', '', ''],
        ['SAC Code', 'Description', 'UQC', 'Total Qty', 'Taxable Value (₹)', 'IGST', 'CGST (₹)', 'SGST (₹)', 'Total Tax (₹)'],
        ['996331', 'Restaurant Services — Dine-In & Takeaway', 'NA', filteredData.reduce((a, b) => a + (b.count || 0), 0), Math.round(gstTaxable), 0, Math.round(gstCGST), Math.round(gstSGST), Math.round(gstTotalTax)],
      ];
      XLSX.utils.sheet_add_aoa(ws, hsnData, { origin: `A${hsnStart}` });
      styleCell(ws, `A${hsnStart}`, hdrStyle(DARK, BLUE, true, 11));
      if (!ws['!merges']) ws['!merges'] = [];
      ws['!merges'].push({ s: { r: hsnStart - 1, c: 0 }, e: { r: hsnStart - 1, c: 8 } });
      // header row
      hsnData[1].forEach((_, ci) => {
        styleCell(ws, XLSX.utils.encode_cell({ r: hsnStart, c: ci }), hdrStyle(MID, BLUE));
      });
      // data row
      hsnData[2].forEach((val, ci) => {
        const addr = XLSX.utils.encode_cell({ r: hsnStart + 1, c: ci });
        if (ci === 0 || ci === 1 || ci === 2) {
          ws[addr] = { v: val, t: 's', s: cellStyle(true, ci === 0 ? GOLD : ci === 2 ? '666666' : WHITE, '0D0D0D') };
        } else {
          ws[addr] = { v: val, t: 'n', s: { ...numFmt(true, ci === 5 ? '444444' : ci >= 6 ? GREEN : WHITE), fill: { patternType: 'solid', fgColor: { rgb: '0D0D0D' } } } };
        }
      });

      // ── PAYMENT RECONCILIATION FOOTER ──
      const payRecStart = hsnStart + 5;
      const cashTotal = filteredData.reduce((a, b) => a + (b.cash || 0), 0);
      const upiTotal  = filteredData.reduce((a, b) => a + (b.upi || 0), 0);
      const cardTotal = filteredData.reduce((a, b) => a + (b.card || 0), 0);
      const paySum    = cashTotal + upiTotal + cardTotal;
      const payDiff   = Math.round(gstTotalRev) - paySum;
      const isBalanced = payDiff === 0;

      const payRecData = [
        ['PAYMENT MODE RECONCILIATION', ''],
        ['Cash Collected (₹)', cashTotal],
        ['UPI Collected (₹)', upiTotal],
        ['Card Collected (₹)', cardTotal],
        ['─────────────────', '─────────────'],
        ['Total Collected (₹)', paySum],
        ['Gross Revenue (₹)', Math.round(gstTotalRev)],
        ['Difference (₹)', payDiff],
        ['Status', isBalanced ? '✓ BALANCED — No discrepancy' : `⚠ MISMATCH — ₹${Math.abs(payDiff)} unaccounted`],
      ];
      XLSX.utils.sheet_add_aoa(ws, payRecData, { origin: `A${payRecStart}` });
      styleCell(ws, `A${payRecStart}`, hdrStyle(DARK, isBalanced ? GREEN : AMBER, true, 11));
      if (!ws['!merges']) ws['!merges'] = [];
      ws['!merges'].push({ s: { r: payRecStart - 1, c: 0 }, e: { r: payRecStart - 1, c: 1 } });
      payRecData.slice(1).forEach((row, ri) => {
        const r = payRecStart + 1 + ri;
        const altBg = ri % 2 === 0 ? '0D0D0D' : '111111';
        const isDivider = row[0].startsWith('─');
        const isStatus  = row[0] === 'Status';
        const isDiff    = row[0].startsWith('Difference');
        ws[`A${r}`] = {
          v: row[0], t: 's',
          s: isDivider
            ? cellStyle(false, '333333', '0A0A0A')
            : cellStyle(false, isDiff ? (isBalanced ? GREEN : AMBER) : '888888', altBg)
        };
        if (isDivider) {
          ws[`B${r}`] = { v: row[1], t: 's', s: cellStyle(false, '333333', '0A0A0A') };
        } else if (isStatus) {
          ws[`B${r}`] = { v: row[1], t: 's', s: cellStyle(true, isBalanced ? GREEN : AMBER, altBg, 'right') };
        } else {
          ws[`B${r}`] = {
            v: row[1], t: 'n',
            s: {
              ...numFmt(
                row[0].includes('Total') || isDiff,
                isDiff ? (isBalanced ? GREEN : AMBER) : row[0].includes('Total') ? GOLD : WHITE
              ),
              fill: { patternType: 'solid', fgColor: { rgb: altBg } }
            }
          };
        }
      });

      const finalGSTRow = payRecStart + payRecData.length + 2;
      ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: finalGSTRow, c: 9 } });
      ws['!cols'] = [28, 14, 16, 14, 14, 14, 14, 14, 14, 14].map(w => ({ wch: w }));
      XLSX.utils.book_append_sheet(wb, ws, 'GST Register');
    }

    // ══════════════════════════════════
    // SHEET 11: INVOICE REGISTER
    // Individual bill-level detail for GSTR-1
    // Pass ordersData prop to enable this sheet
    // ══════════════════════════════════
{
  const ws = {};
  addTitleBlock(
    ws,
    `${tenantConfig?.name || tenantId} — INVOICE REGISTER`,
    `Individual bill-level detail for ${periodLabel} · Required for GSTR-1`,
    todayStr
  );

  if (!ordersData || ordersData.length === 0) {
    ws['A5'] = { v: 'NO ORDER DATA AVAILABLE', t: 's', s: cellStyle(true, 'C0392B', '1A1208') };
    ws['A6'] = { v: 'Check that /orders/:tenantId endpoint is returning data, and that ordersData state is populated before export.', t: 's', s: cellStyle(false, '888888', '0A0A0A') };
    ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: 7, c: 13 } });
    ws['!cols'] = [14, 12, 12, 10, 18, 14, 30, 14, 14, 12, 12, 12, 12, 12].map(w => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws, 'Invoice Register');
  } else {
    // KPIs
const periodOrders = ordersData.filter(order => {
  if (order.billDetails?.isSettlementAnchor !== true) return false; // ← one row per bill, not per order
  // Bill date (same as the analytics/GST figures); a party billed after midnight belongs to the day on the invoice.
  const dateStr = order.billDetails?.headerDateStringIST || new Date(new Date(order.createdAt).getTime() + 330 * 60000).toISOString().split('T')[0];
  if (type === 'daily')   return dateStr === todayStr;
  if (type === 'weekly') {
    const weekAgo = new Date(new Date().getTime() + 330 * 60000 - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    return dateStr >= weekAgo && dateStr <= todayStr;
  }
  if (type === 'monthly') return dateStr.startsWith(exportMonthStr);
  if (type === 'annual')  return dateStr.startsWith(`${viewDate.getFullYear()}-`);
  return true;
});
// KPIs follow the exported period (they summed EVERY loaded bill, so they disagreed with the rows below).
const invTotal    = periodOrders.length;
const invRevTotal = periodOrders
  .reduce((a, b) => a + (b.billDetails?.grandTotal || 0), 0);    
const invTaxable  = invRevTotal / (1 + _totalGstPct);
const invCGST     = invTaxable * _cgstPct;
const invSGST     = invTaxable * _sgstPct;

    const kpiLabels = ['TOTAL INVOICES', 'GROSS REVENUE', 'TOTAL CGST', 'TOTAL SGST'];
    const kpiValues = [
      invTotal,
      `₹${Math.round(invRevTotal).toLocaleString()}`,
      `₹${Math.round(invCGST).toLocaleString()}`,
      `₹${Math.round(invSGST).toLocaleString()}`
    ];
    const kpiColors = [GOLD, GREEN, GOLD, GOLD];
    kpiLabels.forEach((label, i) => {
      const col = String.fromCharCode(65 + i * 2);
      ws[`${col}5`] = { v: label, t: 's', s: kpiLabelStyle() };
      ws[`${col}6`] = { v: kpiValues[i], t: typeof kpiValues[i] === 'number' ? 'n' : 's', s: kpiStyle(kpiColors[i]) };
      if (!ws['!merges']) ws['!merges'] = [];
      ws['!merges'].push({ s: { r: 4, c: i * 2 }, e: { r: 4, c: i * 2 + 1 } });
      ws['!merges'].push({ s: { r: 5, c: i * 2 }, e: { r: 5, c: i * 2 + 1 } });
    });

    const headers = [
      'Invoice No', 'Date', 'Time (IST)', 'Table No',
      'Customer Name', 'Phone',
      'Items (Summary)', 'Gross Amount (₹)',
      'Taxable Value (₹)', `CGST ${(_cgstPct*100).toFixed(2).replace(/\.00$/, '')}% (₹)`, `SGST ${(_sgstPct*100).toFixed(2).replace(/\.00$/, '')}% (₹)`,
      'Total Tax (₹)', 'Payment Mode', 'Status'
    ];
    XLSX.utils.sheet_add_aoa(ws, [[''], ['BILL-LEVEL INVOICE DETAIL', '', '', '', '', '', '', '', '', '', '', '', '', ''], headers], { origin: 'A8' });
    styleCell(ws, 'A9', hdrStyle(DARK, GOLD, true, 10));
    if (!ws['!merges']) ws['!merges'] = [];
    ws['!merges'].push({ s: { r: 8, c: 0 }, e: { r: 8, c: 13 } });
    headers.forEach((_, ci) => styleCell(ws, XLSX.utils.encode_cell({ r: 9, c: ci }), hdrStyle()));


    periodOrders.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    periodOrders.forEach((order, ri) => {
      const createdAt  = new Date(order.createdAt);
      const dateStr    = createdAt.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric' });
      const timeStr    = createdAt.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
      const gross      = order.billDetails?.grandTotal || order.billDetails?.itemsTotal || 0;
const taxable    = gross / (1 + _totalGstPct);
const cgst       = taxable * _cgstPct;
const sgst       = taxable * _sgstPct;
      const itemSummary = (order.items || [])
        .slice(0, 3)
        .map(i => `${i.name}×${i.quantity}`)
        .join(', ') + ((order.items || []).length > 3 ? ` +${order.items.length - 3} more` : '');
      const payMode    = order.paymentMode || (order.billDetails?.cash > 0 ? 'Cash' : order.billDetails?.upi > 0 ? 'UPI' : 'Card') || '—';
      const isPaid     = order.paymentStatus === 'paid' || order.paymentStatus === 'Paid' || order.status === 'settled';
      const invoiceNo  = `INV-${String(ri + 1).padStart(4, '0')}`;
      const altBg      = ri % 2 === 0 ? '0D0D0D' : '111111';

      const row = [
        invoiceNo, dateStr, timeStr, order.tableNumber || '—',
        order.customerName || order.billDetails?.name || 'Guest',
        order.customerPhone || order.billDetails?.phone || '—',
        itemSummary || '—',
        Math.round(gross), Math.round(taxable), Math.round(cgst), Math.round(sgst),
        Math.round(cgst + sgst), payMode, isPaid ? '✓ PAID' : '⏳ PENDING'
      ];

      row.forEach((val, ci) => {
        const addr = XLSX.utils.encode_cell({ r: 10 + ri, c: ci });
        if (ci === 0) ws[addr] = { v: val, t: 's', s: cellStyle(true, GOLD, altBg) };
        else if ([1, 2].includes(ci)) ws[addr] = { v: val, t: 's', s: cellStyle(false, '888888', altBg, 'center') };
        else if (ci === 3) ws[addr] = { v: val, t: 's', s: cellStyle(true, WHITE, altBg, 'center') };
        else if ([4, 5].includes(ci)) ws[addr] = { v: val, t: 's', s: cellStyle(false, ci === 4 ? WHITE : '666666', altBg) };
        else if (ci === 6) ws[addr] = { v: val, t: 's', s: cellStyle(false, '666666', altBg) };
        else if ([7, 8].includes(ci)) ws[addr] = { v: val, t: 'n', s: { ...numFmt(true, ci === 7 ? GREEN : WHITE), fill: { patternType: 'solid', fgColor: { rgb: altBg } } } };
        else if ([9, 10, 11].includes(ci)) ws[addr] = { v: val, t: 'n', s: { ...numFmt(false, GOLD), fill: { patternType: 'solid', fgColor: { rgb: altBg } } } };
        else if (ci === 12) ws[addr] = { v: val, t: 's', s: cellStyle(false, BLUE, altBg, 'center') };
        else ws[addr] = { v: val, t: 's', s: statusStyle(isPaid) };
      });
    });

    const invTotRow = periodOrders.length + 11;
    const invTotData = [
      'PERIOD TOTALS', '', '', '', '', '',
      `${periodOrders.length} invoices`,
      Math.round(invRevTotal), Math.round(invTaxable), Math.round(invCGST), Math.round(invSGST),
      Math.round(invCGST + invSGST), '', ''
    ];
    XLSX.utils.sheet_add_aoa(ws, [invTotData], { origin: `A${invTotRow}` });
    invTotData.forEach((val, ci) => {
      const addr = XLSX.utils.encode_cell({ r: invTotRow - 1, c: ci });
      ws[addr] = {
        v: val, t: typeof val === 'number' ? 'n' : 's',
        s: ci === 0
          ? hdrStyle(DARK, GOLD, true)
          : typeof val === 'number'
          ? { ...numFmt(true, ci === 7 ? GREEN : ci >= 8 ? GOLD : WHITE), fill: { patternType: 'solid', fgColor: { rgb: DARK } } }
          : hdrStyle(DARK, ci === 6 ? GOLD : '333333')
      };
    });

    const noteRow = invTotRow + 2;
    ws[`A${noteRow}`] = { v: 'GSTR-1 NOTE', t: 's', s: cellStyle(true, AMBER, '0A0A0A') };
    ws[`B${noteRow}`] = { v: 'All supplies are B2C (Intra-State). No B2B invoices. SAC: 996331. File GSTR-1 by 11th of following month.', t: 's', s: cellStyle(false, '888888', '0A0A0A') };
    if (!ws['!merges']) ws['!merges'] = [];
    ws['!merges'].push({ s: { r: noteRow - 1, c: 1 }, e: { r: noteRow - 1, c: 13 } });

    ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: noteRow + 2, c: 13 } });
    ws['!cols'] = [14, 12, 12, 10, 18, 14, 30, 14, 14, 12, 12, 12, 12, 12].map(w => ({ wch: w }));
    ws['!rows'] = [{ hpt: 30 }, { hpt: 14 }, { hpt: 12 }, { hpt: 8 }, { hpt: 22 }, { hpt: 30 }];
    XLSX.utils.book_append_sheet(wb, ws, 'Invoice Register');
  }
}
    // ══════════════════════════════════
    // SHEET 10: SUMMARY (updated with new metrics)
    // ══════════════════════════════════
    {
      const ws = {};
      addTitleBlock(ws,`${tenantConfig?.name||tenantId} — REPORT SUMMARY`,`Complete overview for ${periodLabel}`,todayStr);
      const extraRev=extraAnalytics?.totalRevenue||0;
      const extraProfit=extraAnalytics?.totalProfit||0;
      const wastageCost=wastageAnalytics?.totalCost||0;
      const monthStr=exportMonthStr;
      const monthlyPayroll=staffEfficiency.reduce((a,s)=>{const rec=monthlySalaryRecords.find(r=>r.staffId?.toString()===s._id?.toString()&&r.monthStr===monthStr);return a+(Number(rec?.netSalary ?? rec?.baseSalary ?? s.baseSalary)||0);},0);
      const m=waitlistAnalytics?.month||{};

      const summaryData=[
        ['',''],
        ['FINANCIAL SUMMARY',''],
        ['Period',periodLabel],
        ['Total Revenue (₹)',totalRev],
        ['Extra Items Revenue (₹)',extraRev],
        ['Total Orders',totalOrders],
        ['Avg Order Value (₹)',avgOrder],
        ['Gross Profit (₹) — dishes with a recipe + extras',totalGrossProfit+extraProfit],
        ['Overall Margin',`${overallMargin}%`],
        ['Wastage Cost Lost (₹)',wastageCost],
        ['',''],
        ['PAYMENT BREAKDOWN',''],
        ['Cash Collections (₹)',totalCash],
        ['UPI Collections (₹)',totalUPI],
        ['Card Collections (₹)',totalCard],
        ['',''],
        ['WAITLIST & COUNTER',''],
        ['Total Groups This Month',m.total||0],
        ['Conversion Rate',`${m.conversionPct||0}%`],
        ['Avg Wait Time',`${m.avgWaitMin||0} min`],
        ['No-Show Rate',`${m.total>0?Math.round((Math.max(0,m.total-(m.seated||0)-(m.pickupSettled||0))/m.total)*100):0}%`],
        ['Pre-Order Revenue (₹)',m.preOrderRevenue||0],
        ['',''],
        ['INVENTORY SUMMARY',''],
        ['Total Ingredients',inventory.length],
        ['Low Stock Items',inventory.filter(i=>i.currentStock<=i.minThreshold).length],
        ['Total Inventory Value (₹)',inventory.reduce((a,i)=>a+Math.max(0,Math.round(i.currentStock*(i.weightedAvgCost||i.costPrice||0))),0)],
        ['',''],
        ['STAFF SUMMARY',''],
        ['Total Staff',staff.length],
        ['Active This Month',staffEfficiency.filter(s=>s.daysPresent>0).length],
        ['Total Hours Logged',staffEfficiency.reduce((a,s)=>a+(s.totalHours||0),0).toFixed(1)],
        ['Monthly Payroll (₹)',monthlyPayroll],
        ['',''],
        ['REPORT METADATA',''],
        ['Restaurant',tenantConfig?.name||tenantId],
        ['Generated At (IST)',new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})],
        ['Generated By','PRATYEKSHA RESTAURANT OS'],
      ];

      XLSX.utils.sheet_add_aoa(ws,summaryData,{origin:'A5'});
      const sectionHeaders=['FINANCIAL SUMMARY','PAYMENT BREAKDOWN','WAITLIST & COUNTER','INVENTORY SUMMARY','STAFF SUMMARY','REPORT METADATA'];
      summaryData.forEach((row,ri)=>{
        const addr=`A${ri+5}`;
        if (sectionHeaders.includes(row[0])) {
          styleCell(ws,addr,hdrStyle(DARK,GOLD));
          if (!ws['!merges']) ws['!merges']=[];
          ws['!merges'].push({s:{r:ri+4,c:0},e:{r:ri+4,c:1}});
        } else if (row[0]&&row[1]!=='') {
          styleCell(ws,addr,cellStyle(false,'888888'));
          const valAddr=`B${ri+5}`;
          styleCell(ws,valAddr,typeof row[1]==='number'?numFmt(true,WHITE):cellStyle(true,WHITE,'111111','right'));
        }
      });

      ws['!ref']=XLSX.utils.encode_range({s:{r:0,c:0},e:{r:summaryData.length+6,c:1}});
      ws['!cols']=[30,28].map(w=>({wch:w}));
      XLSX.utils.book_append_sheet(wb, ws, 'Summary');
    }

    const filename=`Pratyeksha_${tenantConfig?.name||'Report'}_${type}_${type==='monthly'?exportMonthStr:todayStr}.xlsx`;
    XLSX.writeFile(wb,filename);
    showNotif(`${type.toUpperCase()} report exported — ${Object.keys(wb.Sheets).length} sheets`);

  }).catch(err=>{ console.error(err); showNotif('Export failed — check xlsx install','error'); });
};
  return exportToExcel;
}
