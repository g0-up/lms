---
phase: 1
title: "Hàm sinh mã gợi ý từ tên"
status: completed
priority: P2
effort: "1h"
dependencies: []
---

# Phase 1: Hàm sinh mã gợi ý từ tên

## Overview

Thêm hàm thuần `suggestCode(name)` biến tên tiếng Việt thành slug in hoa hợp lệ với quy tắc mã chặng và mã khóa học. Phase này chưa đụng tới giao diện.

## Context Links

- `apps/web/src/features/stages/model/code-name-form.ts`: schema và `normalizeCode` của hộp thoại tạo; nơi đặt hàm mới.
- `apps/api/internal/domain/code.go:21`: regex `^[A-Z0-9][A-Z0-9_-]{1,19}$` mà mã phải khớp.
- `apps/api/internal/domain/lesson_key.go:51`: `Slugify` phía Go cho `lesson_key`, dùng làm tham chiếu về cách bỏ dấu tiếng Việt (kể cả `đ`). Web chưa có hàm bỏ dấu nào.

## Requirements

- [x] `suggestCode(name: string): string` export từ `code-name-form.ts`.
- [x] Quy tắc, áp dụng theo thứ tự:
  1. Chuẩn hóa `NFD` rồi bỏ mọi dấu kết hợp (`\p{Mn}`); đổi `đ`/`Đ` thành `D` (ký tự này không tách được bằng NFD).
  2. Đổi sang chữ in hoa.
  3. Mỗi chuỗi ký tự ngoài `A-Z0-9` (khoảng trắng, dấu câu, `_`) thành một dấu `-`; bỏ `-` ở hai đầu.
  4. Nếu dài hơn 20 ký tự: giữ các từ đầu sao cho tổng độ dài không quá 20. Nếu riêng từ đầu đã dài hơn 20 thì cắt cứng ở 20 ký tự.
- [x] Kết quả có thể rỗng hoặc chỉ 1 ký tự (tên toàn ký hiệu, tên một chữ). Hàm không tự bù; server vẫn là nơi kiểm mã cuối cùng, như hiện nay.
- [x] Không thêm thư viện mới.

## Bảng ví dụ (dùng làm test)

| Tên | Mã gợi ý |
|---|---|
| `Lập trình nâng cao` | `LAP-TRINH-NANG-CAO` |
| `Docker cơ bản` | `DOCKER-CO-BAN` |
| `Đại số tuyến tính` | `DAI-SO-TUYEN-TINH` |
| `  C++ & Go (2026)  ` | `C-GO-2026` |
| `Cấu trúc dữ liệu và giải thuật` | `CAU-TRUC-DU-LIEU-VA` |
| `go_lang cơ bản` | `GO-LANG-CO-BAN` |
| `A` lặp 25 lần | `A` lặp 20 lần |
| Tên dạng NFD (`"Lập"`) | `LAP` |
| `!!!` | chuỗi rỗng |
| chuỗi rỗng | chuỗi rỗng |

## Files to Create / Modify

- Modify: `apps/web/src/features/stages/model/code-name-form.ts` (thêm `suggestCode`).
- Modify: `apps/web/src/features/stages/model/code-name-form.test.ts` (thêm test theo bảng ví dụ).

## Implementation Steps

1. Viết test trước trong `code-name-form.test.ts` theo bảng ví dụ, cộng một test tính chất: với mọi ví dụ cho kết quả dài từ 2 ký tự, kết quả khớp `/^[A-Z0-9][A-Z0-9_-]{1,19}$/`.
2. Hiện thực `suggestCode` trong `code-name-form.ts` theo bốn quy tắc trên. Đặt giới hạn 20 thành hằng số có tên, kèm chú thích nêu nó khớp quy tắc mã của server.
3. Chạy test của file, sau đó typecheck và lint.

## Todo

- [x] Test theo bảng ví dụ và test tính chất khớp regex.
- [x] Hiện thực `suggestCode`.
- [x] Test, typecheck, lint qua.

## Verification

Chạy trong `apps/web`:

- `pnpm test code-name-form` qua, gồm cả ba test cũ của file.
- `pnpm typecheck` và `pnpm lint` qua.

## Success Criteria

Mọi dòng trong bảng ví dụ cho đúng kết quả, và mọi kết quả dài từ 2 ký tự đều khớp regex mã của server.

## Risk Assessment

- Trình duyệt hoặc jsdom cũ không hỗ trợ `\p{Mn}`: regex cần cờ `u`. Nếu test báo lỗi cú pháp, dùng dải `̀-ͯ` thay thế; dải này đủ cho dấu tiếng Việt.
- Quy tắc mã ở web và server lệch nhau về sau: hằng số giới hạn có chú thích trỏ tới quy tắc của server, và test tính chất giữ regex ngay trong test.

## Next Steps

Phase 2 gọi `suggestCode` từ `CodeNameDialog`.
