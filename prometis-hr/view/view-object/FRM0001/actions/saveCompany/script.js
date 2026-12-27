const page = global._company;
const data = page.formData();
const isDate = function (value) { return moment(value, 'YYYY-MM-DD', true).isValid(); };

if (!data.company_cd) return page.showError('회사코드를 입력해 주세요.', 'company_cd');
if (!data.company_nm) return page.showError('회사명을 입력해 주세요.', 'company_nm');
if (!isDate(data.sta_ymd)) return page.showError('시작일을 YYYY-MM-DD 형식으로 입력해 주세요.', 'sta_ymd');
if (data.end_ymd && !isDate(data.end_ymd)) return page.showError('종료일을 YYYY-MM-DD 형식으로 입력해 주세요.', 'end_ymd');
if (data.end_ymd && data.end_ymd < data.sta_ymd) return page.showError('종료일은 시작일보다 빠를 수 없습니다.', 'end_ymd');
page.showError('');

if (!page.isDirty()) {
    $(document).Toasts('create', { title: '변경한 내용이 없습니다.', autohide: true, delay: 2500 });
    return;
}

global._message.companyList = [ Object.assign(data, {
    company_id: page.current ? page.current.company_id : null,
    end_ymd: data.end_ymd || null,
    _status: page.current ? 'U' : 'C'
}) ];
VB.doAction('save');
