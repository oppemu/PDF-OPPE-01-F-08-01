/* Staging-only: site-inspection-style sign-off for the Form 8 report. */
(function (root) {
    'use strict';
    const report = root.ReportLetter;
    if (!report || typeof report.buildHtml !== 'function') throw new Error('Missing report renderer');
    const originalBuild = report.buildHtml;
    const normalize = s => String(s == null ? '' : s).trim().replace(/[\s\u200b\u200c\u200d\ufeff]+/g, '').toLowerCase();
    // Keep hand-entered position/date tied to the displayed signer, not a row alone.
    const signerIdentity = name => normalize(String(name||'').trim().replace(/^\(\s*|\s*\)$/g,''));
    function signerEditKey(field,id,name){
        const code=Array.from(signerIdentity(name),ch=>ch.codePointAt(0).toString(16)).join('-');
        return 'letter-'+field+'-'+id+'-signer-'+code;
    }
    document.addEventListener('input',event=>{
        const nameField=event.target.closest?.('[data-edit-key^="letter-name-"]');
        const row=nameField?.closest('tr[data-signature-identity]');
        if(!row)return;
        const changed=signerIdentity(nameField.textContent)!==row.dataset.signatureIdentity;
        for(const field of row.querySelectorAll('[data-edit-key*="-signer-"]')){
            field.hidden=changed;
            field.contentEditable=changed?'false':'true';
        }
        if(changed){
            const status=document.getElementById('editorStatus');
            if(status)status.textContent='เปลี่ยนผู้ลงนามแล้ว กรุณากดจัดหน้าใหม่แล้วตรวจสอบตำแหน่งและวันที่ของผู้ลงนามคนใหม่';
        }
    });
    const tidy = s => String(s == null ? '' : s).trim();
    function field(item, label, ...keys) {
        const match = (item.fullRowData || []).find(row => normalize(row.label) === normalize(label) && tidy(row.value));
        return match ? match.value : keys.map(k => item[k]).find(v => tidy(v));
    }
    function roster(v) {
        if (typeof v === 'string') {
            try { v = JSON.parse(v); } catch (_) { return []; }
        }
        return Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
    }
    function verifiedPosition(item, kind, name, people) {
        if (!name) return '';
        if (kind === 'chair') return tidy(field(item,'ตำแหน่งประธานตรวจรับ','chairPosition','colAY'));
        if (kind === 'chief' && people.chiefs.length === 1) {
            const p=tidy(field(item,'ตำแหน่งหัวหน้าผู้ควบคุมงาน','chiefSupervisorPosition','colAZ'));
            if (p) return p;
        }
        const sources = kind === 'chief'
            ? [field(item,'ชื่อหัวหน้าผู้ควบคุมงาน','chiefSupervisor','colAV')]
            : [field(item,'ชื่อผู้ควบคุมงาน','supervisorsData','colAW'),field(item,'ข้อมูลผู้ควบคุมงาน','supervisorsPeople','colBA')];
        const expected = normalize(report.formatPersonName(name));
        const hits = new Set(sources.flatMap(roster).filter(x => normalize(report.formatPersonName(x.name)) === expected)
            .map(x => tidy(x.position)).filter(p => p && p !== '-'));
        return hits.size === 1 ? [...hits][0] : '';
    }

    const columnLabels = ['บทบาทผู้ลงนาม','ชื่อผู้ลงนาม','ตำแหน่ง','ลายเซ็น','วันที่ลงนาม'];
    const columnWidths = [22,24,22,17,15];
    const border='border:0.7pt solid #263341;';
    function textCell(tag, value, style) {
        const node=document.createElement(tag);
        node.textContent=value;
        node.style.cssText=border+'line-height:1.23;overflow-wrap:anywhere;'+style;
        return node;
    }
    function editableCell(key,value,edits,style) {
        const node=textCell('td','',style);
        node.innerHTML=report.editText(key,report.escapeHtml(value),edits);
        return node;
    }
    function makeTable(rows,continued) {
        const group=document.createElement('div');
        group.className='letter-signature-table-block';
        group.style.cssText='break-inside:avoid;margin-top:12pt;';
        const table=document.createElement('table');
        table.style.cssText='border-collapse:collapse;table-layout:fixed;width:100%;font:inherit;font-size:13pt;color:#111;';
        const label=document.createElement('caption');
        label.textContent=continued?'ผู้ลงนาม (ต่อ)':'ผู้ลงนาม';
        label.style.cssText='font-size:15pt;font-weight:700;text-align:left;padding:0 0 4pt;';
        table.append(label);
        const columns=document.createElement('colgroup');
        for(const w of columnWidths){const col=document.createElement('col');col.style.width=w+'%';columns.append(col);}
        table.append(columns);
        const head=table.createTHead().insertRow();
        for(const labelText of columnLabels){
            const cell=textCell('th',labelText,'font-weight:700;text-align:center;background:#f2f4f6;padding:4pt 2pt;');
            cell.scope='col';head.append(cell);
        }
        const body=table.createTBody();
        for(const row of rows)body.append(row);
        group.append(table);
        return group;
    }
    report.buildHtml = function(item, edits={}) {
        const source=originalBuild(item,edits);
        const holder=document.createElement('template');
        holder.innerHTML=source;
        const section=holder.content.querySelector('.letter-signatures');
        if(!section)return source;
        const people=report.getPersonnel(item),chiefCount=Math.max(1,people.chiefs.length);
        const list=[...section.querySelectorAll('.letter-signature-person')];
        const rows=list.map(card=>{
            const kind=card.dataset.personRole;
            const nameEl=card.querySelector('.letter-signature-name');
            const fieldEl=nameEl?.querySelector('[data-edit-key]');
            const role=nameEl?.nextElementSibling;
            if(!fieldEl||!role)throw new Error('Signature fields did not match the original report');
            const id=fieldEl.dataset.editKey.replace(/^letter-name-/,'');
            const expected=kind==='chair'?people.chair:kind==='chief'?people.chiefs[Number(id)]:people.supervisors[Number(id)-chiefCount];
            const entered=tidy(nameEl.textContent).replace(/^\(\s*|\s*\)$/g,'');
            const same=expected&&normalize(entered)===normalize(report.formatPersonName(expected));
            const pos=same?verifiedPosition(item,kind,expected,people):'';
            const tr=document.createElement('tr');tr.dataset.personRole=kind;tr.dataset.signatureIdentity=signerIdentity(entered);
            const bodyStyle='vertical-align:middle;padding:5pt 4pt;';
            const roleCell=textCell('td','',bodyStyle);roleCell.append(...role.childNodes);
            const nameCell=textCell('td','',bodyStyle);nameCell.append(...nameEl.childNodes);
            const posCell=editableCell(signerEditKey('position',id,entered),pos&&pos!=='-'?pos:'........................',edits,bodyStyle);
            const signature=textCell('td','','height:33pt;text-align:center;vertical-align:middle;');
            signature.setAttribute('aria-label','พื้นที่สำหรับลงลายเซ็น');
            const date=editableCell(signerEditKey('signing-date',id,entered),'................',edits,bodyStyle+'text-align:center;');
            tr.append(roleCell,nameCell,posCell,signature,date);
            return tr;
        });
        section.replaceChildren();
        // An atomic table chunk keeps the column headings with its rows on a new PDF page.
        for(let i=0;i<rows.length;i+=4)section.append(makeTable(rows.slice(i,i+4),i>0));
        return holder.innerHTML;
    };
    // Keep the current fonts, numbering, and overflow rules; only swap the signature markup.
    report.renderPaginated=async function (item, edits={}) {
        const container=document.createElement('div');
        container.style.cssText='position:absolute;left:-10000px;top:0;width:816px;visibility:hidden;';
        container.innerHTML=report.buildHtml(item,edits);
        document.body.appendChild(container);
        try {
            if(document.fonts)await document.fonts.ready;
            await Promise.all([...container.querySelectorAll('img')].map(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.onload=img.onerror=resolve;})));
            const pageCount=report.paginate(container);
            for(const d of container.querySelectorAll('.letter-department')){
                if(/[\r\n]/.test(d.textContent)||d.scrollWidth>d.clientWidth+1)throw new Error('ชื่อหน่วยงานต้องอยู่ในบรรทัดเดียว กรุณาตรวจข้อความก่อนพิมพ์');
            }
            return {html:container.innerHTML,pageCount};
        }finally{container.remove();}
    };
}(window));
