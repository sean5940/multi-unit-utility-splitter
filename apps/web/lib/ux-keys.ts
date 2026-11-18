// 화면 요소를 가리키는 UX Key. 2차 에픽 53개, 3차 에픽 38개, 4차 에픽 8개, 5차 에픽 2개, 6차 에픽 6개, 7차 에픽 3개, 이번 에픽 13개를 둔다.
// 값은 brief 의 UXKEY 표에서 `uxkey:` 를 뗀 문자열이다.
// 이름은 값에서 `ux.` 를 떼고 `.`·`_` 로 나눠 camelCase 로 잇는다.
export const uxKeys = {
  // UX-i2-01 정산 입력·계산 (35)
  multiUnitUtilitySplitterI201NextMonth:
    "ux.multi_unit_utility_splitter_i2.01.next_month",
  multiUnitUtilitySplitterI201FileExport:
    "ux.multi_unit_utility_splitter_i2.01.file_export",
  multiUnitUtilitySplitterI201FileImport:
    "ux.multi_unit_utility_splitter_i2.01.file_import",
  multiUnitUtilitySplitterI201ImportDone:
    "ux.multi_unit_utility_splitter_i2.01.import_done",
  multiUnitUtilitySplitterI201ImportError:
    "ux.multi_unit_utility_splitter_i2.01.import_error",
  multiUnitUtilitySplitterI201BillMonth:
    "ux.multi_unit_utility_splitter_i2.01.bill_month",
  multiUnitUtilitySplitterI201UtilityElectric:
    "ux.multi_unit_utility_splitter_i2.01.utility_electric",
  multiUnitUtilitySplitterI201UtilityWater:
    "ux.multi_unit_utility_splitter_i2.01.utility_water",
  multiUnitUtilitySplitterI201BillTotal:
    "ux.multi_unit_utility_splitter_i2.01.bill_total",
  multiUnitUtilitySplitterI201BillUsage:
    "ux.multi_unit_utility_splitter_i2.01.bill_usage",
  multiUnitUtilitySplitterI201MethodProportional:
    "ux.multi_unit_utility_splitter_i2.01.method_proportional",
  multiUnitUtilitySplitterI201MethodEqual:
    "ux.multi_unit_utility_splitter_i2.01.method_equal",
  multiUnitUtilitySplitterI201MethodCommon:
    "ux.multi_unit_utility_splitter_i2.01.method_common",
  multiUnitUtilitySplitterI201UnitRow:
    "ux.multi_unit_utility_splitter_i2.01.unit_row",
  multiUnitUtilitySplitterI201UnitName:
    "ux.multi_unit_utility_splitter_i2.01.unit_name",
  multiUnitUtilitySplitterI201UnitPrev:
    "ux.multi_unit_utility_splitter_i2.01.unit_prev",
  multiUnitUtilitySplitterI201UnitCurr:
    "ux.multi_unit_utility_splitter_i2.01.unit_curr",
  multiUnitUtilitySplitterI201UnitRemove:
    "ux.multi_unit_utility_splitter_i2.01.unit_remove",
  multiUnitUtilitySplitterI201ResultRow:
    "ux.multi_unit_utility_splitter_i2.01.result_row",
  multiUnitUtilitySplitterI201ResultRatio:
    "ux.multi_unit_utility_splitter_i2.01.result_ratio",
  multiUnitUtilitySplitterI201ResultAmount:
    "ux.multi_unit_utility_splitter_i2.01.result_amount",
  multiUnitUtilitySplitterI201CommonShare:
    "ux.multi_unit_utility_splitter_i2.01.common_share",
  multiUnitUtilitySplitterI201UnitAdd:
    "ux.multi_unit_utility_splitter_i2.01.unit_add",
  multiUnitUtilitySplitterI201ReadingError:
    "ux.multi_unit_utility_splitter_i2.01.reading_error",
  multiUnitUtilitySplitterI201UsageSumError:
    "ux.multi_unit_utility_splitter_i2.01.usage_sum_error",
  multiUnitUtilitySplitterI201TotalAmount:
    "ux.multi_unit_utility_splitter_i2.01.total_amount",
  multiUnitUtilitySplitterI201NoticeOpen:
    "ux.multi_unit_utility_splitter_i2.01.notice_open",
  multiUnitUtilitySplitterI201ConsentReject:
    "ux.multi_unit_utility_splitter_i2.01.consent_reject",
  multiUnitUtilitySplitterI201ConsentAccept:
    "ux.multi_unit_utility_splitter_i2.01.consent_accept",
  multiUnitUtilitySplitterI201LimitDialog:
    "ux.multi_unit_utility_splitter_i2.01.limit_dialog",
  multiUnitUtilitySplitterI201LimitPriceMonthly:
    "ux.multi_unit_utility_splitter_i2.01.limit_price_monthly",
  multiUnitUtilitySplitterI201LimitPriceYearly:
    "ux.multi_unit_utility_splitter_i2.01.limit_price_yearly",
  multiUnitUtilitySplitterI201LimitStartMonthly:
    "ux.multi_unit_utility_splitter_i2.01.limit_start_monthly",
  multiUnitUtilitySplitterI201LimitStartYearly:
    "ux.multi_unit_utility_splitter_i2.01.limit_start_yearly",
  multiUnitUtilitySplitterI201LimitClose:
    "ux.multi_unit_utility_splitter_i2.01.limit_close",

  // UX-i2-02 세입자 안내문 (8)
  multiUnitUtilitySplitterI202NoticeBack:
    "ux.multi_unit_utility_splitter_i2.02.notice_back",
  multiUnitUtilitySplitterI202NoticeCard:
    "ux.multi_unit_utility_splitter_i2.02.notice_card",
  multiUnitUtilitySplitterI202NoticeCopy:
    "ux.multi_unit_utility_splitter_i2.02.notice_copy",
  multiUnitUtilitySplitterI202NoticeCopied:
    "ux.multi_unit_utility_splitter_i2.02.notice_copied",
  multiUnitUtilitySplitterI202NoticeCopyError:
    "ux.multi_unit_utility_splitter_i2.02.notice_copy_error",
  multiUnitUtilitySplitterI202CopyFallback:
    "ux.multi_unit_utility_splitter_i2.02.copy_fallback",
  multiUnitUtilitySplitterI202NoticePrint:
    "ux.multi_unit_utility_splitter_i2.02.notice_print",
  multiUnitUtilitySplitterI202NoticeEmpty:
    "ux.multi_unit_utility_splitter_i2.02.notice_empty",

  // UX-i2-03 구독 안내와 출시 알림 신청 (10)
  multiUnitUtilitySplitterI203PricingBack:
    "ux.multi_unit_utility_splitter_i2.03.pricing_back",
  multiUnitUtilitySplitterI203ComingSoon:
    "ux.multi_unit_utility_splitter_i2.03.coming_soon",
  multiUnitUtilitySplitterI203PlanSelected:
    "ux.multi_unit_utility_splitter_i2.03.plan_selected",
  multiUnitUtilitySplitterI203PlanMonthly:
    "ux.multi_unit_utility_splitter_i2.03.plan_monthly",
  multiUnitUtilitySplitterI203PlanYearly:
    "ux.multi_unit_utility_splitter_i2.03.plan_yearly",
  multiUnitUtilitySplitterI203PreregEmail:
    "ux.multi_unit_utility_splitter_i2.03.prereg_email",
  multiUnitUtilitySplitterI203PreregSubmit:
    "ux.multi_unit_utility_splitter_i2.03.prereg_submit",
  multiUnitUtilitySplitterI203PreregError:
    "ux.multi_unit_utility_splitter_i2.03.prereg_error",
  multiUnitUtilitySplitterI203PreregSaveError:
    "ux.multi_unit_utility_splitter_i2.03.prereg_save_error",
  multiUnitUtilitySplitterI203PreregDone:
    "ux.multi_unit_utility_splitter_i2.03.prereg_done",

  // UX-i3-01 퇴실 일할 계산 (37)
  multiUnitUtilitySplitterI301MainLink:
    "ux.multi_unit_utility_splitter_i3.01.main_link",
  multiUnitUtilitySplitterI301UnitName:
    "ux.multi_unit_utility_splitter_i3.01.unit_name",
  multiUnitUtilitySplitterI301MoveoutDate:
    "ux.multi_unit_utility_splitter_i3.01.moveout_date",
  multiUnitUtilitySplitterI301UtilityElectric:
    "ux.multi_unit_utility_splitter_i3.01.utility_electric",
  multiUnitUtilitySplitterI301UtilityWater:
    "ux.multi_unit_utility_splitter_i3.01.utility_water",
  multiUnitUtilitySplitterI301UtilityBoth:
    "ux.multi_unit_utility_splitter_i3.01.utility_both",
  multiUnitUtilitySplitterI301BasisMeter:
    "ux.multi_unit_utility_splitter_i3.01.basis_meter",
  multiUnitUtilitySplitterI301BasisDays:
    "ux.multi_unit_utility_splitter_i3.01.basis_days",
  multiUnitUtilitySplitterI301StartDate:
    "ux.multi_unit_utility_splitter_i3.01.start_date",
  multiUnitUtilitySplitterI301DayruleActual:
    "ux.multi_unit_utility_splitter_i3.01.dayrule_actual",
  multiUnitUtilitySplitterI301DayruleFixed30:
    "ux.multi_unit_utility_splitter_i3.01.dayrule_fixed30",
  multiUnitUtilitySplitterI301DateError:
    "ux.multi_unit_utility_splitter_i3.01.date_error",
  multiUnitUtilitySplitterI301UtilityGroup:
    "ux.multi_unit_utility_splitter_i3.01.utility_group",
  multiUnitUtilitySplitterI301BillTotal:
    "ux.multi_unit_utility_splitter_i3.01.bill_total",
  multiUnitUtilitySplitterI301BillUsage:
    "ux.multi_unit_utility_splitter_i3.01.bill_usage",
  multiUnitUtilitySplitterI301MeterPrev:
    "ux.multi_unit_utility_splitter_i3.01.meter_prev",
  multiUnitUtilitySplitterI301MeterMoveout:
    "ux.multi_unit_utility_splitter_i3.01.meter_moveout",
  multiUnitUtilitySplitterI301MeterError:
    "ux.multi_unit_utility_splitter_i3.01.meter_error",
  multiUnitUtilitySplitterI301MonthShare:
    "ux.multi_unit_utility_splitter_i3.01.month_share",
  multiUnitUtilitySplitterI301Result:
    "ux.multi_unit_utility_splitter_i3.01.result",
  multiUnitUtilitySplitterI301ResultEmpty:
    "ux.multi_unit_utility_splitter_i3.01.result_empty",
  multiUnitUtilitySplitterI301ResultBlocked:
    "ux.multi_unit_utility_splitter_i3.01.result_blocked",
  multiUnitUtilitySplitterI301ResultUnitPrice:
    "ux.multi_unit_utility_splitter_i3.01.result_unit_price",
  multiUnitUtilitySplitterI301ResultUsage:
    "ux.multi_unit_utility_splitter_i3.01.result_usage",
  multiUnitUtilitySplitterI301ResultDays:
    "ux.multi_unit_utility_splitter_i3.01.result_days",
  multiUnitUtilitySplitterI301ResultBasisDays:
    "ux.multi_unit_utility_splitter_i3.01.result_basis_days",
  multiUnitUtilitySplitterI301ResultShare:
    "ux.multi_unit_utility_splitter_i3.01.result_share",
  multiUnitUtilitySplitterI301ResultTotal:
    "ux.multi_unit_utility_splitter_i3.01.result_total",
  multiUnitUtilitySplitterI301ReferenceNote:
    "ux.multi_unit_utility_splitter_i3.01.reference_note",
  multiUnitUtilitySplitterI301NoticePreview:
    "ux.multi_unit_utility_splitter_i3.01.notice_preview",
  multiUnitUtilitySplitterI301NoticeEmpty:
    "ux.multi_unit_utility_splitter_i3.01.notice_empty",
  multiUnitUtilitySplitterI301NoticeCopy:
    "ux.multi_unit_utility_splitter_i3.01.notice_copy",
  multiUnitUtilitySplitterI301NoticeCopied:
    "ux.multi_unit_utility_splitter_i3.01.notice_copied",
  multiUnitUtilitySplitterI301NoticeCopyError:
    "ux.multi_unit_utility_splitter_i3.01.notice_copy_error",
  multiUnitUtilitySplitterI301CopyFallback:
    "ux.multi_unit_utility_splitter_i3.01.copy_fallback",
  multiUnitUtilitySplitterI301SubNotice:
    "ux.multi_unit_utility_splitter_i3.01.sub_notice",
  multiUnitUtilitySplitterI301PricingLink:
    "ux.multi_unit_utility_splitter_i3.01.pricing_link",

  // UX-i3-02 정산 입력 퇴실 링크 (1)
  multiUnitUtilitySplitterI302MoveoutLink:
    "ux.multi_unit_utility_splitter_i3.02.moveout_link",

  // UX-i4-01 퇴실 일할 계산(두 달 나눔) (7)
  multiUnitUtilitySplitterI401MoveoutDateError:
    "ux.multi_unit_utility_splitter_i4.01.moveout_date_error",
  multiUnitUtilitySplitterI401StartDateError:
    "ux.multi_unit_utility_splitter_i4.01.start_date_error",
  multiUnitUtilitySplitterI401MonthShareHint:
    "ux.multi_unit_utility_splitter_i4.01.month_share_hint",
  multiUnitUtilitySplitterI401SegmentRow:
    "ux.multi_unit_utility_splitter_i4.01.segment_row",
  multiUnitUtilitySplitterI401SegmentBasis:
    "ux.multi_unit_utility_splitter_i4.01.segment_basis",
  multiUnitUtilitySplitterI401SegmentShare:
    "ux.multi_unit_utility_splitter_i4.01.segment_share",
  multiUnitUtilitySplitterI401CapNote:
    "ux.multi_unit_utility_splitter_i4.01.cap_note",

  // UX-i4-02 정산 입력 정산 월 막힘 (1)
  multiUnitUtilitySplitterI402MonthError:
    "ux.multi_unit_utility_splitter_i4.02.month_error",

  // UX-i5-01 정산 입력 다음 달 정산 고리 (2)
  multiUnitUtilitySplitterI501PrevTotalHint:
    "ux.multi_unit_utility_splitter_i5.01.prev_total_hint",
  multiUnitUtilitySplitterI501TotalWait:
    "ux.multi_unit_utility_splitter_i5.01.total_wait",

  // UX-i6-01 정산 입력 이력 입구 (3)
  multiUnitUtilitySplitterI601HistoryDoor:
    "ux.multi_unit_utility_splitter_i6.01.history_door",
  multiUnitUtilitySplitterI601HistoryTitle:
    "ux.multi_unit_utility_splitter_i6.01.history_title",
  multiUnitUtilitySplitterI601HistoryDesc:
    "ux.multi_unit_utility_splitter_i6.01.history_desc",

  // UX-i6-02 세입자 안내문 이력 입구 (3)
  multiUnitUtilitySplitterI602HistoryDoor:
    "ux.multi_unit_utility_splitter_i6.02.history_door",
  multiUnitUtilitySplitterI602HistoryTitle:
    "ux.multi_unit_utility_splitter_i6.02.history_title",
  multiUnitUtilitySplitterI602HistoryDesc:
    "ux.multi_unit_utility_splitter_i6.02.history_desc",

  // UX-i7-01 정산 입력 달 중간 입구 (3)
  multiUnitUtilitySplitterI701MidmonthDoor:
    "ux.multi_unit_utility_splitter_i7.01.midmonth_door",
  multiUnitUtilitySplitterI701MidmonthTitle:
    "ux.multi_unit_utility_splitter_i7.01.midmonth_title",
  multiUnitUtilitySplitterI701MidmonthDesc:
    "ux.multi_unit_utility_splitter_i7.01.midmonth_desc",

  // UX-epic-20261119-01 정산 입력 다시 디자인 (8)
  epic2026111901SiteName: "ux.epic_20261119.01.site_name",
  epic2026111901ScreenTitle: "ux.epic_20261119.01.screen_title",
  epic2026111901Content: "ux.epic_20261119.01.content",
  epic2026111901UnitTitle: "ux.epic_20261119.01.unit_title",
  epic2026111901ConsentBand: "ux.epic_20261119.01.consent_band",
  epic2026111901ConsentText: "ux.epic_20261119.01.consent_text",
  epic2026111901ActionBar: "ux.epic_20261119.01.action_bar",
  epic2026111901BarTotalLabel: "ux.epic_20261119.01.bar_total_label",

  // UX-epic-20261119-02 세입자 안내문 다시 디자인 (3)
  epic2026111902ScreenTitle: "ux.epic_20261119.02.screen_title",
  epic2026111902Content: "ux.epic_20261119.02.content",
  epic2026111902ActionBar: "ux.epic_20261119.02.action_bar",

  // UX-epic-20261119-03 가격·사전 등록 다시 디자인 (2)
  epic2026111903ScreenTitle: "ux.epic_20261119.03.screen_title",
  epic2026111903Content: "ux.epic_20261119.03.content",
} as const satisfies { readonly [id: string]: string };
