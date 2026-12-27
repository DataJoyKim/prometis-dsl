// 화면 상태와 공통 함수. pageSetup(custom-html) 이 화면을 그린 뒤 한 번 부른다.
const LABEL = { active: '운영 중', ending: '종료 임박', ready: '시작 전', closed: '종료' };
const FIELD = { company_cd: '#detailCompanyCd', company_nm: '#detailCompanyNm', sta_ymd: '#detailStaYmd', end_ymd: '#detailEndYmd' };

const page = global._company = {
    rows: [],
    filter: 'all',
    current: null,   // 선택한 회사. null 이면 신규 등록
    selectCd: null,  // 다시 조회한 뒤 선택할 회사코드
    FIELD: FIELD,

    statusOf: function (row) {
        const today = moment().format('YYYY-MM-DD');
        if (row.end_ymd && row.end_ymd < today) return 'closed';
        if (row.sta_ymd && row.sta_ymd > today) return 'ready';
        if (row.end_ymd && row.end_ymd <= moment().add(30, 'days').format('YYYY-MM-DD')) return 'ending';
        return 'active';
    },

    // '운영 중' 에는 종료 임박도 들어간다 (지표와 필터 공통)
    matches: function (row, filter) {
        return filter === 'all' || row.status === filter || (filter === 'active' && row.status === 'ending');
    },

    formData: function () {
        const data = {};
        for (const key in FIELD) data[key] = $(FIELD[key]).val().trim();
        return data;
    },

    isDirty: function () {
        const data = page.formData();
        const base = page.current || {};
        return Object.keys(FIELD).some(function (key) { return data[key] !== (base[key] || ''); });
    },

    confirmLeave: function () {
        return !page.isDirty() || confirm('저장하지 않은 변경이 있습니다. 계속하시겠습니까?');
    },

    showError: function (message, key) {
        $('#companyDetailHead .frm-detail-error').text(message || '');
        $('#cardDetail .is-invalid').removeClass('is-invalid');
        if (key) $(FIELD[key]).addClass('is-invalid').trigger('focus');
    },

    // 상세 영역을 채운다. row 가 null 이면 신규 등록 상태
    show: function (row) {
        page.current = row;
        page.showError('');
        for (const key in FIELD) {
            const value = (row && row[key]) || '';
            const picker = $(FIELD[key]).val(value).data('daterangepicker');
            if (picker) { // 달력도 같은 날짜(비었으면 오늘)에서 열리게 한다
                picker.setStartDate(value || moment().format('YYYY-MM-DD'));
                picker.setEndDate(value || moment().format('YYYY-MM-DD'));
            }
        }
        $('#companyDetailHead .frm-detail-name').text(row ? row.company_nm : '새 회사');
        $('#companyDetailHead .frm-badge')
            .attr('class', 'frm-badge frm-badge-' + (row ? row.status : 'new'))
            .text(row ? row.status_nm : '신규');
        $('#btnDelete').toggle(!!row);
        page.selectRow();
    },

    // 목록의 선택 표시를 지금 상세와 맞춘다
    selectRow: function () {
        const api = companySheet.getSheetObj();
        let found = false;
        api.forEachNode(function (node) {
            if (page.current && node.data.company_id === page.current.company_id) {
                found = true;
                node.setSelected(true);
                api.ensureNodeVisible(node);
            }
        });
        if (!found) api.deselectAll();
    },

    renderList: function () {
        const rows = page.rows.filter(function (row) { return page.matches(row, page.filter); });
        $('#companySheet').trigger('bindData', [ rows ]);
        page.selectRow();
    },

    setRows: function (rows) {
        page.rows = rows.map(function (row) {
            const status = page.statusOf(row);
            return Object.assign({}, row, { status: status, status_nm: LABEL[status] });
        });
        const count = function (filter) {
            return page.rows.filter(function (row) { return page.matches(row, filter); }).length;
        };
        $('div[dataProvider="companySummary"]').trigger('bindData', [ [ {
            total: page.rows.length, active: count('active'), ending: count('ending'), closed: count('closed')
        } ] ]);
    }
};

// sheet 에 행 선택 액션과 배지 컬럼이 없어 AG Grid API 로 붙인다 (docs/prd/view-builder-gaps.md)
const api = companySheet.getSheetObj();
api.setGridOption('columnDefs', api.getColumnDefs().map(function (def) {
    if (def.field === 'company_nm') {
        def.flex = 1;
        def.minWidth = 160;
    }
    if (def.field === 'status_nm') {
        def.cellRenderer = function (params) {
            const badge = document.createElement('span');
            const status = Object.keys(LABEL).find(function (key) { return LABEL[key] === params.value; });
            badge.className = 'frm-badge frm-badge-' + status;
            badge.textContent = params.value;
            return badge;
        };
    }
    return def;
}));
api.addEventListener('selectionChanged', function () {
    const selected = companySheet.getSelectedRowData();
    if (!selected || (page.current && page.current.company_id === selected.company_id)) return;
    if (!page.confirmLeave()) {
        page.selectRow();
        return;
    }
    page.show(page.rows.find(function (row) { return row.company_id === selected.company_id; }));
});

$('#keyword').attr('placeholder', '회사코드 또는 회사명을 입력하고 Enter').on('keydown', function (e) {
    if (e.key === 'Enter' && !e.originalEvent.isComposing) VB.doAction('search');
});
$('#companyFilter').on('click', '.frm-chip', function () {
    page.filter = $(this).data('filter');
    $('#companyFilter .frm-chip').attr('aria-pressed', 'false');
    $(this).attr('aria-pressed', 'true');
    page.renderList();
});

page.show(null);
VB.doAction('search');
