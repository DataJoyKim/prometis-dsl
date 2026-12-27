const page = global._company;
if (!page.confirmLeave()) return;
$('#keyword').val('');
page.filter = 'all';
$('#companyFilter .frm-chip').each(function () {
    $(this).attr('aria-pressed', String($(this).data('filter') === 'all'));
});
VB.doAction('reload');
