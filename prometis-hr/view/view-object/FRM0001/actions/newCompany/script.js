const page = global._company;
if (!page.confirmLeave()) return;
page.show(null);
$('#detailCompanyCd').trigger('focus');
