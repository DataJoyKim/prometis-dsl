const page = global._company;
page.setRows(contents.companyList || []);

// 저장한 회사 → 보고 있던 회사 → 첫 번째 회사 순서로 선택한다
const currentId = page.current && page.current.company_id;
const next = page.rows.find(function (row) { return page.selectCd && row.company_cd === page.selectCd; })
    || page.rows.find(function (row) { return row.company_id === currentId; })
    || page.rows.find(function (row) { return page.matches(row, page.filter); })
    || null;
page.selectCd = null;
page.show(next);
page.renderList();
