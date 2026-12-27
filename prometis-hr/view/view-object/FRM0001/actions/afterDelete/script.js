global._company.current = null;
$(document).Toasts('create', { class: 'bg-success', title: '삭제했습니다.', autohide: true, delay: 2500 });
VB.doAction('reload');
