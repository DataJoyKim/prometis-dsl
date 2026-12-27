global._company.selectCd = global._message.companyList[0].company_cd;
$(document).Toasts('create', { class: 'bg-success', title: '저장했습니다.', autohide: true, delay: 2500 });
VB.doAction('reload');
