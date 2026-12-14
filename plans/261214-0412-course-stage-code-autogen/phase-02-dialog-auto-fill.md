---
phase: 2
title: "Tự điền mã trong hộp thoại tạo"
status: in-progress
priority: P2
effort: "2h"
dependencies: [1]
---

# Phase 2: Tự điền mã trong hộp thoại tạo

## Overview

Nối `suggestCode` vào `CodeNameDialog` để ô mã tự điền theo tên trong cả "Tạo chặng" và "Tạo khóa học", với điều kiện người dùng chưa sửa tay ô mã.

## Context Links

- `apps/web/src/features/stages/components/code-name-dialog.tsx`: hộp thoại dùng chung; `CodeNameFields` đăng ký hai ô bằng `form.register`.
- `apps/web/src/features/stages/components/new-stage-dialog.tsx`, `apps/web/src/features/courses/components/new-course-dialog.tsx`: hai lớp bọc chỉ truyền copy.
- `apps/web/src/shared/ui/form-dialog.tsx`: gọi `reset(defaultValues)` mỗi lần mở và focus ô nhập đầu tiên.
- Test trang: `apps/web/src/features/stages/pages/stages-page.test.tsx`, `apps/web/src/features/courses/pages/courses-page.test.tsx`.
- E2E điền mã rồi tên qua hộp thoại: `apps/web/e2e/content-rules.spec.ts:38`, `apps/web/e2e/learning-cycle.spec.ts:204`.

## Requirements

- [x] Khi ô tên đổi và ô mã chưa bị sửa tay, đặt giá trị ô mã bằng `suggestCode(tên)`.
- [x] Khi người dùng gõ vào ô mã, đánh dấu "đã sửa tay" và ngừng tự điền. Khi ô mã bị xóa trắng, bỏ đánh dấu để gợi ý chạy lại ở lần đổi tên kế tiếp.
- [x] Mở lại hộp thoại thì đánh dấu được đặt lại cùng với form.
- [x] Ô Tên đứng trước ô Mã trong lưới, để ô Tên nhận focus khi mở (FormDialog focus ô đầu tiên).
- [x] Trợ giúp của ô mã cho biết mã tự sinh và sửa được:
  - Chặng: "Tự sinh từ tên, sửa được. Duy nhất, dùng trong báo cáo."
  - Khóa học: "Tự sinh từ tên, sửa được."
- [x] Lỗi trùng mã (`takenCode`) và lỗi bắt buộc hoạt động như cũ. Nếu form đã submit một lần, việc tự điền mã phải xóa lỗi bắt buộc của ô mã (truyền `shouldValidate` theo `formState.isSubmitted`).

## Architecture

Toàn bộ logic nằm trong `CodeNameFields`:

- Một cờ `codeEdited` (ref) cho biết người dùng đã sửa tay ô mã.
- `form.register("name", { onChange })`: nếu cờ tắt, gọi `form.setValue("code", suggestCode(value), { shouldValidate: form.formState.isSubmitted })`.
- `form.register("code", { onChange })`: đặt cờ bằng `value.trim() !== ""`.
- `setValue` do chương trình gọi không kích hoạt `onChange` của ô mã, nên việc tự điền không tự bật cờ.
- Đặt lại cờ khi `open` chuyển sang `true`. Truyền `open` xuống `CodeNameFields`, hoặc giữ cờ ở `CodeNameDialog` và đặt lại trong `onOpenChange`; chọn cách ít prop hơn sau khi xác nhận nội dung Dialog có bị unmount khi đóng hay không.

Không đổi `codeNameSchema`, `CodeNameOutput`, hook mutation hay API client.

## Files to Create / Modify

- Modify: `apps/web/src/features/stages/components/code-name-dialog.tsx` (tự điền, cờ sửa tay, đổi thứ tự ô).
- Modify: `apps/web/src/features/stages/components/new-stage-dialog.tsx` (`codeHelp`).
- Modify: `apps/web/src/features/courses/components/new-course-dialog.tsx` (`codeHelp`).
- Modify: `apps/web/src/features/stages/pages/stages-page.test.tsx` (test mới).
- Modify: `apps/web/src/features/courses/pages/courses-page.test.tsx` (test mới).

## Implementation Steps

1. Thêm test vào `stages-page.test.tsx` (dùng helper `openCreate` và `recordRequests` sẵn có):
   - Chỉ gõ "Docker cơ bản" vào Tên chặng: ô Mã chặng có giá trị `DOCKER-CO-BAN`; bấm tạo thì body của `POST /stages` là `{ code: "DOCKER-CO-BAN", name: "Docker cơ bản" }`.
   - Gõ tên, sửa ô mã thành `DK`, gõ thêm vào tên: ô mã vẫn là `DK`.
   - Gõ tên, sửa mã, xóa trắng ô mã, gõ thêm vào tên: ô mã lại theo tên.
   - Gõ tên rồi đóng hộp thoại bằng Hủy, mở lại: hai ô rỗng, gõ tên thì mã lại tự điền.
2. Thêm test tương ứng tối thiểu vào `courses-page.test.tsx`: gõ "Lập trình nâng cao" thì mã là `LAP-TRINH-NANG-CAO` và body `POST /courses` khớp. Các nhánh sửa tay đã được phủ ở phía chặng vì cùng một component.
3. Sửa `CodeNameFields` theo mục Architecture; đổi thứ tự hai `Field` để Tên đứng trước.
4. Cập nhật `codeHelp` ở hai lớp bọc.
5. Chạy toàn bộ test web. Ba test cũ của mỗi trang (bắt buộc cả hai ô, mã in hoa, trùng mã) phải qua mà không sửa: chúng gõ mã trước nên cờ sửa tay đã bật khi gõ tên.
6. Chạy `make e2e` để xác nhận `content-rules.spec.ts` và `learning-cycle.spec.ts` vẫn tạo được chặng và khóa học với mã tự nhập. Nếu `fill()` của Playwright ở ô mã không bật cờ sửa tay, đó là lỗi của phần hiện thực (cờ phải bám theo sự kiện thay đổi của ô), không phải lý do để sửa spec.

## Todo

- [x] Test trang chặng: tự điền, giữ mã sửa tay, xóa trắng thì gợi ý lại, mở lại thì đặt lại.
- [x] Test trang khóa học: tự điền và body request.
- [x] Tự điền, cờ sửa tay, thứ tự ô trong `code-name-dialog.tsx`.
- [x] `codeHelp` ở hai lớp bọc.
- [x] Test web, typecheck, lint, lint:design qua (1034 test).
- [ ] `make e2e` qua. Chưa chạy được ngày 2026-12-14: container `lms-postgres-1` không khởi động vì `gosu` trong image `postgres:16-alpine` treo ở 99% CPU trên máy dev; lỗi môi trường, không liên quan thay đổi này.

## Verification

Chạy trong `apps/web`:

- `pnpm test stages-page courses-page code-name-form` qua.
- `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm lint:design` qua.

Chạy ở gốc repo:

- `make e2e` qua. Theo `.claude/rules/process-management.md`, kiểm tra stack e2e đã chạy chưa trước khi khởi động, và chạy `make e2e-down` khi xong nếu chính phiên này đã khởi động nó.

## Success Criteria

- Gõ tên trong cả hai hộp thoại thì ô mã hiện slug in hoa tương ứng và request tạo gửi đúng mã đó.
- Mã sửa tay không bị ghi đè; xóa trắng ô mã hoặc mở lại hộp thoại thì gợi ý hoạt động lại.
- Không test cũ nào phải sửa kỳ vọng.

## Risk Assessment

- **Tên cho mã dưới 2 ký tự hoặc rỗng** (ví dụ tên "C"): ô mã nhận gợi ý không hợp lệ, server trả lỗi định dạng và hộp thoại hiện thông báo như hiện nay. Chấp nhận, vì kiểm định dạng ở web nằm ngoài yêu cầu.
- **Mã gợi ý trùng mã đã có**: luồng `CONFLICT` hiện có giữ hộp thoại mở và báo "Mã … đã tồn tại." ở ô mã; người dùng sửa mã. Không cần thêm xử lý.
- **Đổi thứ tự ô làm lệch so với `prototype/`**: đây là giả định của plan, ghi ở `plan.md`. Nếu bị từ chối, giữ thứ tự cũ; logic tự điền không phụ thuộc thứ tự.
- **Snapshot hình ảnh**: `apps/web/e2e/__screenshots__` có thể chứa ảnh hộp thoại. Nếu `make e2e` báo lệch ảnh do thứ tự ô hoặc dòng trợ giúp mới, xem ảnh lệch rồi mới cập nhật snapshot.

## Security Considerations

Không có thay đổi về quyền hay dữ liệu. Mã vẫn được server kiểm bằng `domain.ParseCode` và ràng buộc CHECK, UNIQUE trong cơ sở dữ liệu.

## Next Steps

Sau khi xong: review bằng `/ak:code-review`, rồi commit theo conventional commit (`feat(web): ...`).
