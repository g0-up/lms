---
title: Hiện thực tự sinh mã khóa học và mã chặng từ tên
date: 2026-12-14
summary: "Ô mã trong hộp thoại tạo chặng/khóa học tự điền slug in hoa từ tên; test web qua, e2e chưa chạy được do Postgres dev không khởi động."
---

# Hiện thực tự sinh mã khóa học và mã chặng từ tên

## What happened
Hiện thực plan `plans/261214-0412-course-stage-code-autogen`.

- `apps/web/src/features/stages/model/code-name-form.ts`: thêm `suggestCode` (bỏ dấu, in hoa, nối `-`, giữ trọn từ trong 20 ký tự).
- `apps/web/src/features/stages/components/code-name-dialog.tsx`: ô Tên đứng trước ô Mã; gõ tên thì mã tự điền cho tới khi người dùng gõ mã; xóa trắng mã thì gợi ý chạy lại.
- Dòng trợ giúp mới ở `new-stage-dialog.tsx` và `new-course-dialog.tsx`.

## Evidence
`pnpm test` (98 file, 1034 test), `pnpm typecheck`, `pnpm lint`, `pnpm lint:design` qua. Không sửa kỳ vọng của test cũ.

## Problems
- ESLint `react-hooks/refs` từ chối cờ "đã sửa tay" bằng `useRef` đọc trong handler truyền cho `register`; đổi sang `useState`.
- `make e2e` chưa chạy: `lms-postgres-1` khởi động lại thì entrypoint treo ở `gosu postgres ...` (99% CPU, không log, healthcheck "no response"). Một container thử `postgres:16-alpine` chạy `gosu postgres true` cũng treo. Đã dừng `lms-postgres-1` và xóa container thử. Dữ liệu trong volume `lms_pgdata` không bị đụng tới.

## Next steps
- Tìm nguyên nhân `gosu` treo trên máy dev (Docker hoặc kernel), rồi chạy `POSTGRES_HOST_PORT=5433 make e2e`.
- Commit khi e2e qua.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
