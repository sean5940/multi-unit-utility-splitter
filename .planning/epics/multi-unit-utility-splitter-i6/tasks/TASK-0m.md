<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: multi-unit-utility-splitter-i6
task-id: TASK-0m
deps: [TASK-0a, TASK-0c, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/multi-unit-utility-splitter-i6/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0m: 진입 웨이브 머지 게이트

## 1. 목적

진입 웨이브(TASK-0a·0c·0d)가 모두 에픽 루트에 머지된 뒤에 구현 task 가 시작하게 막는다. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다(ADR-0009 2.3).

- 연결되는 brief 능력: _N/A_(흐름 제어 task)
- 끝나면: TASK-1 과 TASK-2 가 함께 ready 가 된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음.
- 명시적 제외 (non-goals): 코드·문서 변경 전부.
- 건드리면 회귀 나는 것: 없음.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0c, TASK-0d.
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: TASK-0a·TASK-0c·TASK-0d 의 PR 이 모두 `epic/multi-unit-utility-splitter-i6` 에 머지됐다(L0 가 확인한다).
- [ ] V2: 머지된 에픽 루트에서 `ultra.config.json` 의 `gates` 가 모두 green 이다(L1 게이트 재실행).

## N. Notes

_N/A_
