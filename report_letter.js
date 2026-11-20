/* หนังสือรายงานส่วนแรก: อ่านข้อมูลจาก item ของแถวที่เลือกเท่านั้น */
(function (root) {
    'use strict';
    const contacts = typeof module !== 'undefined' && module.exports ? require('./report_contacts.js') : root.ReportContacts;

    const BLANK = '................................';
    // รหัสในชีตคงเดิม แปลงเฉพาะการแสดงผลเอกสาร ตามรายชื่อที่ผู้ใช้ยืนยัน
    const DEPARTMENT_NAMES = Object.freeze({
        ASD: 'งานบริหารและพัฒนาระบบ',
        MLC: 'งานบริหารและพัฒนาระบบ',
        SVD: 'งานบริหารและพัฒนาระบบ',
        DMP: 'งานออกแบบและผังแม่บท',
        UBS: 'งานสาธารณูปโภคและระบบอาคาร',
        TAS: 'งานจราจรและความปลอดภัย',
        LSE: 'งานภูมิทัศน์และสิ่งแวดล้อม',
        PMH: 'งานบริหารอาคารมหิดลสิทธาคาร',
        SUD: 'งานพัฒนาเพื่อความยั่งยืน'
    });
    const DEPARTMENT_EXTENSIONS = Object.freeze({
        'งานภูมิทัศน์และสิ่งแวดล้อม': '1211',
        'งานจราจรและความปลอดภัย': '1253',
        'งานบริหารและพัฒนาระบบ': '1112',
        'งานออกแบบและผังแม่บท': '1138',
        'งานพัฒนาเพื่อความยั่งยืน': '1121',
        'งานบริหารอาคารมหิดลสิทธาคาร': '6602'
    });
    // เติมเฉพาะคำนำหน้าที่ตรวจยืนยันจากฐานบุคลากร ไม่เดาจากชื่อหรือตำแหน่ง
    const PERSON_PREFIXES = Object.freeze({
        "อิทธิโชติ จักรไพวงศ์": "ผศ.ดร.",
        "พุฒิเศรษฐ์ ตันติเมฆิน": "นาย",
        "สุพจน์ ภาษีรอด": "นาย",
        "เนตรา แย้มเดช": "นางสาว",
        "อรวรรณ ไพรี": "นางสาว",
        "ปิยนุช ถาวร": "นางสาว",
        "ฤทัยรัตน์ พิเชฐบวรกุล": "นางสาว",
        "อิสสรียา จิตวรานนท์": "นางสาว",
        "รรินทิพย์ จักรพันธุ์ ณ อยุธยา": "นางสาว",
        "พรหมสิทธิ์ แคฝอย": "นาย",
        "นงนุช คนมั่น": "นางสาว",
        "พิรดาณัฐ พยุง": "นางสาว",
        "วรวัฒน์ ภมรพล": "นาย",
        "พิรญาณ์ ณ น่าน": "นางสาว",
        "วรัญญา การะเวก": "นาง",
        "วริษฐา จันทร์เจือศิริ": "นางสาว",
        "ธิระพงศ์ เหมทานนท์": "นาย",
        "นิภาพร พูลเพิ่ม": "นางสาว",
        "ลินทศักดิ์ จักรพันธุ์": "ม.ล.",
        "อมรรัตน์ โคตรวงค์": "นาง",
        "ศรีวิตรา ปิ่นตบแต่ง": "นางสาว",
        "วิษณุ สว่างใจธรรม": "นาย",
        "พร้อมพงศ์ ผุงเพิ่มตระกูล": "นาย",
        "ปราศรัย เพ็งปรีชา": "นาย",
        "สมชาย มิตรเทวิน": "นาย",
        "ครรชิต ยอดแก้ว": "นาย",
        "ศุภวรรณ อารีจิตรานุสรณ์": "นางสาว",
        "สาธร เบญจชาด": "นาย",
        "สุภาดา ศรีสารคาม": "นางสาว",
        "ณัฐ ตรีลักษณวิลัย": "นาย",
        "มนตรี แสงทวี": "นาย",
        "ศุภชัย เด่นไตรรัตน์": "นาย",
        "ยุทธวัชร อภิวาทนสิริ": "นาย",
        "อัจฉรา กิตติอภินันท์": "นางสาว",
        "อัครนันท์ เซี่ยงเห็น": "ว่าที่ร.ต.",
        "วราลักษณ์ นามเสถียร": "นางสาว",
        "สุรินทร์ วงษ์ตา": "นาย",
        "ฐิตารีย์ วรรณาภรณ์สกุล": "นางสาว",
        "พิสิษฐ์ พยุง": "ว่าที่ร.ต.",
        "พนอ เปียทอง": "นาย",
        "วีระศักดิ์ บัวพันธ์": "นาย",
        "สุพัฒน์ ศรีเอี่ยมจันทร์": "นาย",
        "สุระเชน มะลิงาม": "นาย",
        "สุริยัน จันทร์เงิน": "นาย",
        "สัญชัย สถิตย์สารธรรม": "นาย",
        "พิชยนันท์ พิมพ์ชื่น": "นาย",
        "กมลพรรณ จงคงคาวุฒิ": "นางสาว",
        "ประวิทย์ ไชยชุมภู": "นาย",
        "ณัฐวัฒน์ จันทร์แปลง": "นาย",
        "ฤทธิพร เพียรจันทร์": "นาย",
        "นราธิป เขียวคำรพ": "นาย",
        "กบินทร์ จงขะวะดี": "นาย",
        "วรรษชล แก้วมณี": "นาย",
        "เมธาวี ชาบัญ": "นาย",
        "ชัยวัฒน์ วิริยะกุล": "นาย",
        "วรทัต หงส์วาณิชวงศ์": "นาย",
        "ทศพร ศรีไกรรส": "นาย",
        "นวพล ยอดภักดี": "นาย",
        "ประพันธ์ ชื่นชมเชาวน์": "นาย",
        "ชนะโชติ เกษาภรณ์": "ว่าที่ร.ต.",
        "อนพัทย์ จันทร์ปราง": "นาย",
        "วีระชน อยู่สำราญ": "นาย",
        "พันธกานต์ แจ่มแจ้ง": "นาย",
        "ไตรภูมิ สุจจิตร์จูล": "นาย",
        "ชลกานต์ เจริญสุข": "นาย",
        "เทิดศักดิ์ ช้างหล่อ": "นาย",
        "สมยศ ลบล้ำเลิศ": "นาย",
        "สรวุฒิ เหล่าสิม": "นาย",
        "ทวี ทัดเทียม": "นาย",
        "ธนชาติ เศรษฐบุตร": "นาย",
        "ภัทรพล ไชยมาตย์": "นาย",
        "ยุทธภูมิ ญานเพิ่ม": "นาย",
        "พิชญา ดลมินทร์": "นางสาว",
        "ศักดิ์นรินทร์ คัญทัพ": "นาย",
        "วิฑูรย์ สุวรรณกิจ": "นาย",
        "พีรพงษ์ จินดานิล": "นาย",
        "บัญชา ฟักเฟื่อง": "นาย",
        "พรชัย โพธิ์ไซย์": "นาย",
        "สถาพร แจ่มใจ": "นาย",
        "ตะวัน ทรัพย์อบรมย์": "นาย",
        "สุรศักดิ์ ต้วมสี": "นาย",
        "โสภาณา จันทร์ทวีนุช": "นางสาว",
        "ทรงกลด สุดตา": "นาย",
        "นพกร เมืองแก้ว": "นาย",
        "ไกรสอน คชมิตร": "นาย",
        "ชนสรณ์ เนียมสุภาพ": "นาย",
        "อำนาจ แม้นพรม": "นาย",
        "นฤเดช เวชบุญ": "นาย",
        "ศุภชัย เรืองเพชร": "นาย",
        "สุรชัย สุวรรณราฐ": "นาย",
        "อนิน นาควัชระ": "นาย",
        "ปิยนันท์ ศรีชุมพวง": "นาย",
        "พชร สาธร": "นาย",
        "อนุชา สิทธิขำ": "นาย",
        "ชัยเทพ เจียมวีระบรรยง": "นาย",
        "บุญฤทธิ์ สายลือนาม": "นาย",
        "ศักดิ์นรินทร์ แก้วหานาม": "นาย",
        "มนัสชาย ประเดิมชัย": "นาย",
        "อุทัยวรรณ เกิดบุญ": "นางสาว",
        "วรพจน์ เฉลิมกลิ่น": "นาย",
        "สมพงษ์ พิเชฐบวรกุล": "นาย",
        "กรรณิการ์ ศรีราณี": "นางสาว",
        "สมชาย สุวิมล": "นาย",
        "สมพล คงอยู่": "นาย",
        "จวน แก่นละออ": "นาย",
        "ชาย ศรีสุริยวงษ์": "นาย",
        "พรภพ ยาเณร": "นาย",
        "อนนท์ ปรางค์แก้ว": "นาย",
        "ธีรพงษ์ การะเกตุ": "นาย",
        "สมหมาย เรืองยศ": "นาย",
        "มนตรี นาคไร่ขิง": "นาย",
        "ศราวุธ เนียมหมวด": "นาย",
        "จีรวัฒน์ หลีล้วน": "นาย",
        "จักรี โพธิ์ทอง": "นาย",
        "ไตรรงค์ นาคไร่ขิง": "นาย",
        "ธนดล เรืองสุภาพ": "นาย",
        "ศิริ โตโสภณ": "นาย",
        "อนันต์ ฤทธิ์คำรพ": "นาย",
        "สราวุฒิ โตสัมพันธ์": "นาย",
        "ธนกฤต เพ็งนาเรนทร์": "นาย",
        "วิทวัฒน์ กิจคงชีพ": "นาย",
        "อัครเดช ดนุดิษฐ": "นาย",
        "อภิชาติ มอญสะแก": "นาย",
        "หนึ่ง เที่ยงราตรี": "นาย",
        "ศุภชัย เนียมสุภาพ": "นาย",
        "อนุรักษ์ สีสดใส": "นาย",
        "ศราวุธ พรศรี": "นาย",
        "วีรยุทธ ทัศนดี": "นาย",
        "วันชนะ พลายจันทร์": "นาย",
        "กฤษณ ทองศรีเมือง": "นาย",
        "อำนาจ ศรีสัมพันธ์": "นาย",
        "จักรยศนันท์ เตียวตระกูล": "นาย",
        "อุทุมพร สุดสวาสดิ์": "นางสาว",
        "วรพจน์ ปัญจมานนท์": "นาย",
        "บัณฑิต โอษคลัง": "นาย",
        "กฤตนันท์ วิจิตรกูล": "นาย",
        "ธีรพงศ์ เกียรติกมลชัย": "นาย",
        "อภิวัฒน์ เศรษฐจารุรักษ์": "นาย",
        "จิรศักดิ์ ทับทิมหอม": "นาย",
        "อภิรักษ์ ฟักภู่": "นาย",
        "อรรถพร ประกอบเพชร": "นาย",
        "วสันต์ รัตนนิธาน": "นาย",
        "ศิริพร ศรีเพ็ญแก้ว": "นางสาว",
        "อคิราภ์ ภูริรักษ์พิติกร": "นางสาว",
        "ศศิวิมล ผุงเพิ่มตระกูล": "นางสาว",
        "มะลุลี เลี่ยมแหลม": "นางสาว",
        "ศันสณีย์ ศิริลักษณ์": "นางสาว",
        "รุ่งทิวา บัวดี": "นางสาว",
        "วราทิพย์ วัฒนวินิจฉัย": "นางสาว",
        "สุฑานาศ สุยพงษ์พันธ์": "นางสาว",
        "เจริญชัย แสงอุทัย": "นาย",
        "สุเทพ วงษ์คำ": "นาย",
        "สวัสดิ์ อาจมาก": "นาย",
        "สมนึก แจ้งเจียนหัด": "นาย",
        "บุญเลิศ ต่ายกระทึก": "นาย",
        "เสน่ห์ ทองศรีเมือง": "นาย",
        "สุดารัตน์ คำภิมูล": "นางสาว",
        "รวี จำเนียร": "นาย",
        "วศิน แสวงสุข": "นาย",
        "นิรมล กมลยชาติ": "นางสาว",
        "วัชระ วัดครุฑ": "นาย",
        "กัญญาณัฐ อุณชาติ": "นางสาว",
        "อดิศักดิ์ อุทัย": "นาย",
        "ปรเมธ เผือกทอง": "นาย",
        "ป้อม แจ่มจรูญ": "นาย",
        "วุฒิชัย แสงเจริญเกียรติ": "นาย",
        "นนทนันท์ ศรีจันทร์": "นาย",
        "ศิริชัย สว่างชม": "นาย",
        "วิชญ์พงศ์ วรรธนะโกวินท์": "นาย"
});
    const PERSON_PREFIX_OVERRIDES = Object.freeze({
        'อิทธิโชติ จักรไพวงศ์': 'ผศ.ดร.'
    });
    function expandDepartment(value) {
        const code = String(value === undefined || value === null ? '' : value).trim().toUpperCase();
        return Object.prototype.hasOwnProperty.call(DEPARTMENT_NAMES, code) ? DEPARTMENT_NAMES[code] : value;
    }
    function departmentExtension(value) {
        const department = String(expandDepartment(value) || '').trim();
        return Object.prototype.hasOwnProperty.call(DEPARTMENT_EXTENSIONS, department) ? DEPARTMENT_EXTENSIONS[department] : '';
    }
    function text(value) {
        if (value === undefined || value === null) return '';
        const result = String(value).trim();
        return /^(?:-|undefined|null)$/i.test(result) ? '' : result;
    }
    function personNameParts(value) {
        const source = text(value).replace(/\s+/g, ' ');
        let bare = source;
        const prefix = /^(?:รองศาสตราจารย์|ผู้ช่วยศาสตราจารย์|ศาสตราจารย์|นายแพทย์|แพทย์หญิง|ทันตแพทย์หญิง|ทันตแพทย์|นางสาว|น\.\s*ส\.|ด\.\s*ช\.|ด\.\s*ญ\.|ว่าที่\s*ร\.\s*ต\.|ม\.\s*ร\.\s*ว\.|ม\.\s*ล\.|ผศ\.|รศ\.|ศ\.|ดร\.|นพ\.|พญ\.|ทพญ\.|ทพ\.|ภญ\.|ภก\.|นาง|นาย|อาจารย์|Mr\.|Mrs\.|Ms\.|Dr\.|Prof\.)\s*/i;
        while (prefix.test(bare)) bare = bare.replace(prefix, '').trim();
        return {source, bare, hasPrefix: source !== bare};
    }
    function formatPersonName(value) {
        const person = personNameParts(value);
        if (!person.source) return '';
        if (Object.prototype.hasOwnProperty.call(PERSON_PREFIX_OVERRIDES, person.bare)) {
            return PERSON_PREFIX_OVERRIDES[person.bare] + person.bare;
        }
        if (person.hasPrefix) return person.source;
        return (Object.prototype.hasOwnProperty.call(PERSON_PREFIXES, person.bare) ? PERSON_PREFIXES[person.bare] : '') + person.source;
    }
    function hasVerifiedPrefix(value) {
        const person = personNameParts(value);
        return !person.source || person.hasPrefix || Object.prototype.hasOwnProperty.call(PERSON_PREFIX_OVERRIDES, person.bare) ||
            (Object.prototype.hasOwnProperty.call(PERSON_PREFIXES, person.bare) && !!PERSON_PREFIXES[person.bare]);
    }
    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[char]));
    }
    function normalize(label) {
        return text(label).replace(/[\s\u200b\u200c\u200d\ufeff]+/g, '').toLowerCase();
    }
    function formatInstallment(value) {
        const source = text(value);
        // เปลี่ยนเฉพาะข้อความในหนังสือ เช่น 3/12 เป็น 3 ไม่แก้ค่าต้นทาง
        const match = source.match(/^([0-9๐-๙]+)\s*[/／]\s*[0-9๐-๙]+$/);
        return match ? match[1] : source;
    }
    function formatSubject(value) {
        // ตัดเฉพาะเลขลำดับหน้าชื่อ ไม่ตัดตัวเลขหรือเครื่องหมายในชื่อโครงการ/งาน
        return text(value).replace(/^(?:\([0-9๐-๙]+\)|[0-9๐-๙]+[.)])\s*/, '')
            .replace(/^[0-9๐-๙]+\s+(?=งาน|โครงการ)/, '');
    }
    function rawField(item, labels, directKeys) {
        for (const label of labels) {
            const match = (item.fullRowData || []).find(row => normalize(row.label) === normalize(label));
            if (match && text(match.value)) return match.value;
        }
        for (const key of directKeys || []) {
            if (text(item[key])) return item[key];
        }
        return '';
    }
    function field(item, labels, directKeys) { return text(rawField(item, labels, directKeys)); }
    function parsePeople(value) {
        if (typeof value === 'string') {
            const source = text(value);
            if (!source) return [];
            try { value = JSON.parse(source); } catch (_) {
                if (/^[\[{]/.test(source)) return [];
                value = source.split(/[,;\n]+/);
            }
        }
        if (!Array.isArray(value)) return [];
        return value.map(person => text(typeof person === 'string' ? person : person && person.name)).filter(Boolean);
    }
    function getPersonnel(item) {
        const chiefs = rawField(item, ['ชื่อหัวหน้าผู้ควบคุมงาน'], ['chiefSupervisor', 'colAV']);
        const roster = rawField(item, ['ชื่อผู้ควบคุมงาน'], ['supervisorsData', 'colAW']);
        const details = (item.fullRowData || []).find(row => normalize(row.label) === normalize('ข้อมูลผู้ควบคุมงาน'));
        // AW เป็นรายชื่อในรายการนั้น ใช้ BA สำรองเฉพาะเมื่อไม่มี AW ไม่ดึงชื่อผู้กรอกมาแทน
        return {
            chair: field(item, ['ชื่อประธานตรวจรับ'], ['committeeChair', 'colAU']),
            chiefs: parsePeople(chiefs),
            supervisors: parsePeople(roster || (details && details.value) || item.supervisorsPeople || item.colBA)
        };
    }
    function editText(key, html, edits = {}, formatEdited) {
        const changed = Object.prototype.hasOwnProperty.call(edits, key);
        const content = changed ? (formatEdited ? formatEdited(String(edits[key])) : escapeHtml(String(edits[key]))) : html;
        return `<span class="pdf-edit-text${changed ? ' pdf-edited-text' : ''}" data-edit-key="${escapeHtml(key)}">${content}</span>`;
    }
    function editHeaderLine(key, label, valueHtml, edits) {
        const compactGap = key === 'letter-subject' || key === 'letter-recipient';
        const line = (html, separator = '') => `<span class="letter-label${compactGap ? ' letter-label-three-spaces' : ''}">${label}${separator ? `<span class="letter-gap-text">${escapeHtml(separator)}</span>` : ''}</span><span class="letter-field-value">${html}</span>`;
        return editText(key, line(valueHtml), edits, value => {
            // Keep the configured gap after the original label when the line is edited.
            // A deliberately deleted/renamed label stays as the user typed it.
            if (!value.startsWith(label)) return escapeHtml(value);
            const tail = value.slice(label.length);
            const separator = tail.match(/^[ \t\u00a0]*/)[0];
            return line(escapeHtml(tail.slice(separator.length)), separator);
        });
    }
    // Document 1 has no footer (including the descriptive metadata line).
    // Keep the public helper for compatibility; old preview footer edits are ignored.
    function footerHtml() { return ''; }
    function signaturesHtml(item, edits = {}) {
        const personnel = getPersonnel(item);
        const signature = (name, role, key, id) => `<div class="letter-signature-person" data-person-role="${key}"><div class="letter-signature-space" aria-label="พื้นที่สำหรับลงลายมือชื่อ"></div><div class="letter-signature-name">${editText('letter-name-' + id, `( ${escapeHtml(formatPersonName(name) || BLANK)} )`, edits)}</div><div>${editText('letter-role-' + id, role, edits)}</div></div>`;
        const chiefs = personnel.chiefs.length ? personnel.chiefs : [''];
        const supervisors = personnel.supervisors.length || personnel.chiefs.length ? personnel.supervisors : [''];
        // นับเฉพาะผู้ควบคุมงาน: คู่ให้หัวหน้ากลางแถวท้าย คี่ให้หัวหน้าขวาคู่คนสุดท้าย
        const rows = [];
        // When both names are blank, the form still shows one slot for each role.
        // Layout uses the slots rendered; a named chief with no supervisor has zero slots.
        const odd = supervisors.length % 2 === 1;
        const pairedCount = odd ? supervisors.length - 1 : supervisors.length;
        for (let i = 0; i < pairedCount; i += 2) {
            rows.push(`<div class="letter-signature-row">${signature(supervisors[i], 'ผู้ควบคุมงาน', 'supervisor', chiefs.length + i)}${i + 1 < pairedCount ? signature(supervisors[i + 1], 'ผู้ควบคุมงาน', 'supervisor', chiefs.length + i + 1) : '<div></div>'}</div>`);
        }
        chiefs.forEach((name, i) => {
            const chief = signature(name, 'หัวหน้าผู้ควบคุมงาน', 'chief', i);
            if (odd) {
                const last = supervisors.length - 1;
                const left = i === 0 ? signature(supervisors[last], 'ผู้ควบคุมงาน', 'supervisor', chiefs.length + last) : '<div></div>';
                rows.push(`<div class="letter-signature-row letter-signature-chief-right">${left}${chief}</div>`);
            } else {
                rows.push(`<div class="letter-signature-row letter-signature-chief-center">${chief}</div>`);
            }
        });
        const chair = signature(personnel.chair, 'ประธานกรรมการตรวจรับพัสดุ', 'chair', 'chair');
        const lastChiefRow = rows.pop();
        // For an even roster the closest supervisor pair is above the centered chief.
        // Keep that pair with the chief and chair when there is only one chief.
        const priorPair = !odd && personnel.supervisors.length > 0 && chiefs.length === 1 ? rows.pop() : '';
        rows.push(`<div class="letter-signature-final">${priorPair}${lastChiefRow}<div class="letter-signature-row letter-signature-chair-right">${chair}</div></div>`);
        return `<div class="letter-signatures">${rows.join('')}</div>`;
    }
    function formatDate(value) {
        value = text(value);
        if (!value) return '';
        // API ปัจจุบันส่งวันที่ภาษาไทยมาแล้ว ไม่แปลงซ้ำเป็นปี พ.ศ. อีกครั้ง
        if (/[ก-๙]/.test(value)) return value;
        const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
        const local = value.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})(?:\s.*)?$/);
        if (!iso && !local) return value;
        const year = Number(iso ? iso[1] : local[3]);
        const month = Number(iso ? iso[2] : local[2]);
        const day = Number(iso ? iso[3] : local[1]);
        const ce = year > 2400 ? year - 543 : year;
        if (month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(ce, month, 0)).getUTCDate()) return value;
        const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
            'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
        return `${day} ${months[month - 1]} ${ce + 543}`;
    }
    function getPhoneContact(item) {
        // C is the report owner. AU/AV/AW are signatories, not substitute contact people.
        const name = field(item, ['ชื่อผู้กรอกข้อมูล'], ['colC']);
        if (!name) return { name: '', status: 'missing-name', phone: '', extension: '' };
        const match = contacts ? contacts.lookup(name) : { status: 'unavailable', contact: null };
        return { name, status: match.status, phone: match.contact ? match.contact.phone : '', extension: match.status === 'matched' ? match.contact.extension : '' };
    }
    function formatPhoneNumber(value) {
        const source = text(value);
        if (/^02\d{7}$/.test(source)) return source.replace(/^(02)(\d{3})(\d{4})$/, '$1-$2-$3');
        if (/^0\d{9}$/.test(source)) return source.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3');
        return source;
    }
    function getFields(item) {
        const get = (labels, keys) => field(item, labels, keys);
        const recordedDepartment = get(['หน่วยงาน', 'หน่วยงานต้นสังกัด'], ['colD']);
        const mappedDepartment = expandDepartment(recordedDepartment);
        const reporter = get(['ชื่อผู้กรอกข้อมูล'], ['colC']);
        // SVD is a site code. Correct only this confirmed report owner's unit;
        // the shared SVD mapping, source row, and signatory roles stay unchanged.
        const department = normalize(personNameParts(reporter).bare) === normalize('วรทัต หงส์วาณิชวงศ์')
            && mappedDepartment === DEPARTMENT_NAMES.SVD
            ? DEPARTMENT_NAMES.UBS : mappedDepartment;
        const contact = getPhoneContact(item);
        return {
            department,
            company: get(['ชื่อบริษัทดำเนินการ'], ['colJ']),
            subject: formatSubject(get(['เรื่องที่ดำเนินการ'], ['colI'])),
            // ต้นแบบลิงก์ P และ C โดยตรง จึงไม่สลับไปใช้ BB หรือ AW/BA
            installment: formatInstallment(get(['เข้าดำเนินการครั้งที่'], ['colP'])),
            signer: get(['ชื่อผู้กรอกข้อมูล'], ['colC']),
            contractNumber: get(['เลขที่สัญญา'], ['colAT']),
            contractDate: formatDate(get(['วันที่ลงนามในสัญญา'], ['colAX'])),
            // วันที่บนหนังสือกับวันที่ส่งงานจริงเป็นคนละข้อมูล ห้ามใช้แทนกัน
            // คอลัมน์ใหม่ค้นหาจากหัวคอลัมน์ ไม่ผูกกับตำแหน่งที่อาจเปลี่ยนได้
            companyLetterDate: formatDate(get(['วันที่บนหนังสือบริษัท'], ['submissionLetterDate'])),
            submissionDate: formatDate(get(['วันที่บริษัทส่งงาน', 'วันที่บริษัทส่งงานจริง'], ['submissionDate', 'colBC'])),
            reportDate: '', // ออกวันที่เอกสารในระบบภายหลัง ไม่ดึงจากชีต
            completionDate: formatDate(get(['วันที่ดำเนินการแล้วเสร็จ'], ['colS'])),
            recipientName: formatPersonName(get(['ชื่อประธานตรวจรับ'], ['colAU'])),
            recipientPosition: get(['ตำแหน่งประธานตรวจรับ'], ['colAY']),
            status: get(['สถานะงาน'], ['colAM']),
            // ช่องที่ไม่มีข้อมูลให้เว้นจุดไว้ ไม่ใช้ ID/เลขสัญญาหรือวันที่อื่นแทน
            memoNumber: '', // ออกเลขที่เอกสารในระบบภายหลัง
            phoneNumber: formatPhoneNumber(contact.phone),
            phoneExtension: contact.extension,
            companyLetterNumber: get(['เลขที่หนังสือส่งงานของบริษัท', 'เลขที่หนังสือส่งมอบงาน', 'เลขที่หนังสือบริษัท'], ['submissionLetterNo'])
        };
    }
    function statusKind(status) {
        if (!status) return 'unknown';
        if (/(?:ไม่|ยังไม่)\s*แล้วเสร็จ|ไม่เป็นไปตาม|ไม่ครบ|ไม่ผ่าน|ระหว่างดำเนิน|ยังดำเนิน|ค้าง|รอแก้|มีข้อบกพร่อง/.test(status)) return 'incomplete';
        return /^แล้วเสร็จ\s*เป็นไปตามเงื่อนไขของสัญญา$/.test(status) ? 'complete' : 'unknown';
    }
    function getPdfFilename(item) {
        const clean = value => text(value).normalize('NFC')
            .replace(/[<>:"/\\|?*\u0000-\u001f\u007f-\u009f]/g, ' ')
            .replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '')
            .replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '');
        const graphemes = value => typeof Intl.Segmenter === 'function'
            ? [...new Intl.Segmenter('th', {granularity: 'grapheme'}).segment(value)].map(part => part.segment)
            : (value.match(/\P{M}\p{M}*|\p{M}+/gu) || []);
        const shorten = (value, limit) => {
            const parts = graphemes(value);
            if (parts.length <= limit) return value;
            const candidate = parts.slice(0, limit).join('');
            if (typeof Intl.Segmenter === 'function') {
                const boundaries = [...new Intl.Segmenter('th', {granularity: 'word'}).segment(value)]
                    .map(part => part.index + part.segment.length)
                    .filter(end => end <= candidate.length && end >= candidate.length * 0.65);
                if (boundaries.length) return candidate.slice(0, boundaries[boundaries.length - 1]).trim();
            }
            return candidate.trim();
        };
        const topic = clean(getFields(item).subject).replace(/\.pdf$/i, '').split(/\s+เพื่อ(?=[ก-๙\s])/)[0].trim();
        const rawId = clean(item.colA || '');
        const idParts = graphemes(/^[._\- ]*$/.test(rawId) ? '' : shorten(rawId, 24));
        while (new TextEncoder().encode(idParts.join('')).length > 80) idParts.pop();
        const id = clean(idParts.join(''));
        const fallbackId = Number.isFinite(Number(item.rowIndex)) && Number(item.rowIndex) > 0 ? `รายการ-${item.rowIndex}` : '';
        const suffix = id || fallbackId;
        // Leave room for the extension on filesystems with a 255-byte name limit.
        const parts = graphemes(clean(shorten(topic, 32)) || 'รายงาน');
        const assemble = () => clean([parts.join(''), suffix].filter(Boolean).join('_'));
        while (new TextEncoder().encode(assemble() + '.pdf').length > 220) parts.pop();
        let stem = assemble() || 'รายงาน';
        if (/^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])(?:\.|$)/i.test(stem)) stem = 'รายงาน_' + stem;
        return stem + '.pdf';
    }
    function buildHtml(item, edits = {}) {
        const fields = getFields(item);
        const value = key => `<span data-field="${key}">${escapeHtml(fields[key] || BLANK)}</span>`;
        const installment = value('installment');
        const companyPrefix = /^บริษัท/.test(fields.company) ? '' : 'บริษัท ';
        let finding;
        if (statusKind(fields.status) === 'complete') {
            finding = `บัดนี้ ผู้ควบคุมงานได้ตรวจสอบการดำเนินงานดังกล่าวเรียบร้อยแล้ว พบว่าผู้รับจ้างได้ดำเนินงานงวดที่ ${installment} แล้วเสร็จครบถ้วนตามสัญญาจ้างทุกประการ ตั้งแต่วันที่ ${value('completionDate')} โดยมีรายละเอียดตามเอกสารแนบ จึงเห็นสมควรตรวจรับงานงวดที่ ${installment} ได้`;
        } else if (statusKind(fields.status) === 'incomplete') {
            finding = `บัดนี้ ผู้ควบคุมงานได้ตรวจสอบการดำเนินงานงวดที่ ${installment} แล้ว พบว่าสถานะการดำเนินงานคือ ${value('status')} โดยมีรายละเอียดตามเอกสารแนบ ทั้งนี้ ผลการพิจารณาตรวจรับงานงวดที่ ${installment} ${BLANK}`;
        } else {
            finding = `บัดนี้ การดำเนินงานงวดที่ ${installment} มีสถานะตามข้อมูลว่า ${value('status')} โดยมีรายละเอียดตามเอกสารแนบ ทั้งนี้ ผลการพิจารณาตรวจรับงานงวดที่ ${installment} ${BLANK}`;
        }
        const edit = (key, html) => editText(key, html, edits);
        const headerLine = (key, label, html = '') => editHeaderLine(key, label, html, edits);
        return `<section class="letter-page" lang="th" aria-label="หนังสือรายงานผลการตรวจสอบการส่งมอบงาน" data-row-index="${escapeHtml(item.rowIndex)}">
            <div class="letter-content"><div class="letter-opening">
            <img class="letter-logo" src="report-logo.png" alt="ตรามหาวิทยาลัยมหิดล">
            <div class="letter-header">
                <div class="letter-department">${edit('letter-department', value('department'))}</div>
                <div>${edit('letter-division', 'กองกายภาพและสิ่งแวดล้อม')}</div>
                <div>${edit('letter-university', 'สำนักงานอธิการบดี มหาวิทยาลัยมหิดล')}</div>
                <div class="letter-phone">${edit('letter-phone', `โทร. ${value('phoneNumber')} ${/^กด\s/.test(fields.phoneExtension) ? '' : 'ต่อ '}${value('phoneExtension')}`)}</div>
            </div>
            <div class="letter-meta">
                <div data-field="memo-number-line">${headerLine('letter-number', 'ที่')}</div>
                <div data-field="memo-date-line">${headerLine('letter-date', 'วันที่')}</div>
                <div class="letter-subject">${headerLine('letter-subject', 'เรื่อง', `รายงานผลการตรวจสอบการส่งมอบงาน งวดที่ ${installment} ${value('subject')}`)}</div>
            </div>
            <div class="letter-recipient">${headerLine('letter-recipient', 'เรียน', 'ประธานกรรมการตรวจรับพัสดุ')}</div></div>
            <div class="letter-body">
                <p>${edit('letter-body-0', `ตามที่ ${companyPrefix}${value('company')} ได้มีหนังสือเลขที่ ${value('companyLetterNumber')} ลงวันที่ ${value('companyLetterDate')} แจ้งขอส่งมอบงานงวดที่ ${installment} ตามสัญญาที่ ${value('contractNumber')} ลงวันที่ ${value('contractDate')} นั้น`)}</p>
                <p>${edit('letter-body-1', finding)}</p>
                <p>${edit('letter-body-2', 'จึงเรียนมาเพื่อโปรดพิจารณา โดยเห็นสมควรนัดประชุมคณะกรรมการตรวจรับพัสดุ เพื่อพิจารณาตรวจรับงานดังกล่าวต่อไป จักขอบคุณยิ่ง')}</p>
            </div>
            ${signaturesHtml(item, edits)}</div>
            ${footerHtml(1, edits)}
        </section>`;
    }
    function paginate(container) {
        const first = container.querySelector('.letter-page');
        if (!first) return 0;
        const body = first.querySelector('.letter-body');
        const signatures = first.querySelector('.letter-signatures');
        const blocks = [...body.children].map(node => ({node, kind: 'body'}));
        const signatureBlocks = [...signatures.children];
        body.remove(); signatures.remove();
        let page = first;
        let section = null;
        let kind = '';
        // Keep the existing bottom safety margin when checking whether a group fits.
        const contentLimit = () => page.getBoundingClientRect().bottom - (10 * 96 / 25.4) - (14 * 1.3) - 8;
        const fits = node => node.getBoundingClientRect().bottom <= contentLimit();
        const newPage = () => {
            page = first.cloneNode(false);
            page.classList.add('letter-continuation');
            page.innerHTML = '<div class="letter-content"></div>';
            container.appendChild(page);
            numberPages(container); // เผื่อพื้นที่เลข -2- ก่อนวัดความสูงเนื้อหาหน้าถัดไป
            section = null; kind = '';
        };
        const append = block => {
            if (kind !== block.kind || !section) {
                section = document.createElement('div');
                section.className = block.kind === 'body' ? 'letter-body' : 'letter-signatures';
                page.querySelector('.letter-content').appendChild(section);
                kind = block.kind;
            }
            section.appendChild(block.node);
        };
        const fitSignatures = group => {
            group.style.removeProperty('--signature-gap');
            group.style.removeProperty('--signature-space');
            if (fits(group)) return true;
            // ลดเฉพาะพื้นที่ว่าง โดยคงฟอนต์และช่องสำหรับเซ็นอย่างน้อยหนึ่งบรรทัด
            const spacing = ratio => {
                group.style.setProperty('--signature-space', `${20 + 20 * ratio}pt`);
                group.style.setProperty('--signature-gap', `${8 + 24.89 * ratio}pt`);
            };
            spacing(0);
            if (!fits(group)) return false;
            let low = 0, high = 1;
            for (let i = 0; i < 12; i++) {
                const middle = (low + high) / 2;
                spacing(middle);
                if (fits(group)) low = middle; else high = middle;
            }
            spacing(low);
            return true;
        };
        if (!fits(first.querySelector('.letter-opening'))) throw new Error('ส่วนหัวหนังสือยาวเกินพื้นที่หนึ่งหน้า กรุณาตรวจข้อมูลก่อนพิมพ์');
        for (const block of blocks) {
            append(block);
            if (!fits(block.node)) {
                block.node.remove();
                newPage();
                append(block);
                if (!fits(block.node)) throw new Error('ข้อความหรือรายชื่อยาวเกินพื้นที่หนึ่งหน้า กรุณาตรวจข้อมูลก่อนพิมพ์');
            }
        }
        for (const node of signatureBlocks) {
            append({node, kind: 'signatures'});
            // Rebalance spacing on every signature row already on this page.
            // Shrinking only the last row could cause a needless page break.
            if (!fitSignatures(section)) {
                node.remove();
                if (section.children.length) fitSignatures(section);
                else section.remove();
                newPage();
                append({node, kind: 'signatures'});
                if (!fitSignatures(section)) throw new Error('รายชื่อยาวเกินพื้นที่หนึ่งหน้า กรุณาตรวจข้อมูลก่อนพิมพ์');
            }
        }
        return numberPages(container);
    }
    function numberPages(container, startNumber = 1, physicalStartNumber = startNumber) {
        const pages = container.querySelectorAll('.letter-page, .page');
        pages.forEach((page, i) => {
            const number = startNumber + i;
            const physicalNumber = physicalStartNumber + i;
            page.classList.toggle('has-second-page-marker', physicalNumber === 2);
            page.querySelectorAll('[data-pdf-page-number]').forEach(label => {
                if (page.classList.contains('letter-page')) label.remove();
                else label.textContent = number;
            });
            page.querySelectorAll('.pdf-second-page-marker').forEach(marker => marker.remove());
            if (physicalNumber === 2) {
                const marker = document.createElement('div');
                marker.className = 'pdf-second-page-marker';
                marker.textContent = '-2-';
                page.insertBefore(marker, page.firstChild);
            }
        });
        return pages.length;
    }
    async function renderPaginated(item, edits = {}) {
        const container = document.createElement('div');
        container.style.cssText = 'position:absolute;left:-10000px;top:0;width:816px;visibility:hidden;';
        container.innerHTML = buildHtml(item, edits);
        document.body.appendChild(container);
        try {
            if (document.fonts) await document.fonts.ready;
            await Promise.all([...container.querySelectorAll('img')].map(img => img.complete ? Promise.resolve() : new Promise(resolve => { img.onload = img.onerror = resolve; })));
            const pageCount = paginate(container);
            for (const department of container.querySelectorAll('.letter-department')) {
                if (/[\r\n]/.test(department.textContent)) throw new Error('ชื่อหน่วยงานต้องอยู่ในบรรทัดเดียว กรุณาลบการขึ้นบรรทัดใหม่ก่อนพิมพ์');
                if (department.scrollWidth > department.clientWidth + 1) throw new Error('ชื่อหน่วยงานยาวเกินหนึ่งบรรทัด กรุณาตรวจข้อความก่อนพิมพ์');
            }
            return {html: container.innerHTML, pageCount};
        } finally { container.remove(); }
    }
    function missingFields(item) {
        const fields = getFields(item);
        const labels = { department: 'หน่วยงาน', subject: 'เรื่องที่ดำเนินการ', installment: 'งวดงาน', completionDate: 'วันที่ดำเนินการแล้วเสร็จ', company: 'ชื่อบริษัทดำเนินการ', status: 'สถานะงาน', phoneNumber: 'หมายเลขโทรศัพท์', phoneExtension: 'เบอร์ต่อ', companyLetterNumber: 'เลขที่หนังสือบริษัท',
            companyLetterDate: 'วันที่บนหนังสือบริษัท', contractNumber: 'เลขที่สัญญา', contractDate: 'วันที่ลงนามในสัญญา' };
        const missing = Object.keys(labels).filter(key => !fields[key]).map(key => labels[key]);
        const contact = getPhoneContact(item);
        const contactWarnings = {
            'missing-name': 'ไม่มีชื่อผู้กรอกข้อมูลสำหรับค้นหาเบอร์ติดต่อ',
            'not-found': 'ไม่พบชื่อผู้กรอกข้อมูลในรายชื่อเบอร์ติดต่อ',
            'ambiguous': 'ชื่อผู้กรอกข้อมูลซ้ำในรายชื่อเบอร์ติดต่อ ต้องตรวจสอบ',
            'missing-extension': 'รายชื่อเบอร์ติดต่อยังไม่มีเบอร์ต่อของผู้กรอกข้อมูล',
            'unavailable': 'ไม่พบไฟล์ report_contacts.js สำหรับค้นหาเบอร์ต่อ'
        };
        if (contactWarnings[contact.status]) missing.push(contactWarnings[contact.status] + (contact.name ? ': ' + contact.name : ''));
        const personnel = getPersonnel(item);
        if (!personnel.chair) missing.push('ชื่อประธานตรวจรับ');
        if (!personnel.chiefs.length) missing.push('ชื่อหัวหน้าผู้ควบคุมงาน');
        if (!personnel.supervisors.length) missing.push('ชื่อผู้ควบคุมงาน');
        [...new Set([personnel.chair, ...personnel.chiefs, ...personnel.supervisors])].filter(name => name && !hasVerifiedPrefix(name))
            .forEach(name => missing.push('คำนำหน้า ' + name));
        return missing;
    }
    root.ReportLetter = { getPdfFilename, editText, buildHtml, getFields, getPhoneContact, formatPhoneNumber, getPersonnel, parsePeople, formatPersonName, hasVerifiedPrefix, paginate, renderPaginated, numberPages, footerHtml, missingFields, formatDate, formatInstallment, formatSubject, statusKind, escapeHtml, expandDepartment, departmentExtension };
    if (typeof module !== 'undefined' && module.exports) module.exports = root.ReportLetter;
}(typeof window !== 'undefined' ? window : globalThis));
