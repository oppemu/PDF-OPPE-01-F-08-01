/* Staging-only: site-inspection-style sign-off for the Form 8 report. */
(function (root) {
    'use strict';
    const report = root.ReportLetter;
    if (!report || typeof report.buildHtml !== 'function') throw new Error('Missing report renderer');
    const originalBuild = report.buildHtml;
    const normalize = s => String(s == null ? '' : s).trim().replace(/[\s\u200b\u200c\u200d\ufeff]+/g, '').toLowerCase();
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
    function addLabel(parent, label, value, key, edits) {
        const box = document.createElement('div');
        box.style.cssText = 'line-height:1.28;margin-top:3pt;overflow-wrap:anywhere;';
        const heading = document.createElement('span');
        heading.textContent = label;
        box.append(heading);
        const host = document.createElement('span');
        host.innerHTML = report.editText(key, report.escapeHtml(value), edits);
        box.append(...host.childNodes);
        parent.append(box);
    }
    report.buildHtml = function(item, edits = {}) {
        const source=originalBuild(item, edits);
        const holder=document.createElement('template');
        holder.innerHTML=source;
        const section=holder.content.querySelector('.letter-signatures');
        if (!section) return source;
        const people=report.getPersonnel(item);
        const chiefCount=Math.max(1, people.chiefs.length);
        const cards=Array.from(section.querySelectorAll('.letter-signature-person'));
        for(const card of cards){
            const kind=card.dataset.personRole;
            const nameEl=card.querySelector('.letter-signature-name');
            const fieldEl=nameEl && nameEl.querySelector('[data-edit-key]');
            const space=card.querySelector('.letter-signature-space');
            const role=nameEl && nameEl.nextElementSibling;
            if(!fieldEl || !space || !role) throw new Error('Signature fields did not match the original report');
            const id=fieldEl.dataset.editKey.replace(/^letter-name-/,'');
            const expected=kind==='chair' ? people.chair : kind==='chief' ? people.chiefs[Number(id)] : people.supervisors[Number(id)-chiefCount];
            const entered=tidy(nameEl.textContent).replace(/^\(\s*|\s*\)$/g,'');
            const same=expected&&normalize(entered)===normalize(report.formatPersonName(expected));
            const pos=same?verifiedPosition(item,kind,expected,people):'';
            card.style.cssText='min-height:0;text-align:center;break-inside:avoid;';
            role.style.cssText='font-weight:700;line-height:1.25;min-height:18pt;';
            space.style.cssText='height:var(--signature-space,27pt);';
            nameEl.style.cssText='line-height:1.28;margin-top:1pt;overflow-wrap:anywhere;';
            card.insertBefore(role,space);
            addLabel(card,'ตำแหน่ง: ',pos&&pos!=='-'?pos:'........................', 'letter-position-'+id, edits);
            addLabel(card,'วันที่ลงนาม ', '........................','letter-signing-date-'+id,edits);
        }
        // Reference design labels the whole signature group without implying anyone has signed.
        if(section.firstElementChild){
            const title=document.createElement('div');
            title.textContent='ลงนามผ่านระบบ e-Office';
            title.style.cssText='font-size:15pt;font-weight:700;line-height:18pt;margin:12pt 0 0;text-align:left;break-after:avoid;';
            section.firstElementChild.prepend(title);
        }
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
