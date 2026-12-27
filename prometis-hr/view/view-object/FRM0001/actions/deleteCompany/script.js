const current = global._company.current;
if (!current) return;
global._message.companyList = [ {
    company_id: current.company_id,
    company_cd: current.company_cd,
    company_nm: current.company_nm,
    sta_ymd: current.sta_ymd,
    end_ymd: current.end_ymd,
    _status: 'D'
} ];
VB.doAction('deleteWorkflow');
