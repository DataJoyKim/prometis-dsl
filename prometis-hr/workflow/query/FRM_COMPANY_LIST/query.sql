SELECT company_id,
       company_cd,
       company_nm,
       DATE_FORMAT(sta_ymd, '%Y-%m-%d') AS sta_ymd,
       DATE_FORMAT(end_ymd, '%Y-%m-%d') AS end_ymd
  FROM frm_company
 WHERE (#{keyword} IS NULL OR #{keyword} = ''
        OR company_cd LIKE CONCAT('%', #{keyword}, '%')
        OR company_nm LIKE CONCAT('%', #{keyword}, '%'))
 ORDER BY company_cd
