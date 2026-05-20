import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, Platform } from 'react-native';
import { Card } from '../../components/common/Card';
import { useCustomerStore } from '../../store/customerStore';
import { colors, spacing, typography } from '../../theme/tokens';
import type { RideHistoryItem } from '../../mock/data';
import { IconSymbol } from '../../components/ui/icon-symbol';
import { StateView } from '../../components/common/StateView';
import { SkeletonBlock } from '../../components/common/SkeletonBlock';
import { useAppPalette } from '../../theme/palette';
import { useScreenMetrics } from '../../hooks/useScreenMetrics';

const pickupDot = '#1AA3FF';
const dropoffDot = '#FF7A00';
const cardA = '#FFF4F1';
const cardB = '#F4F7FF';

type StatusFilter = 'all' | 'completed' | 'cancelled';
type DateFilter = 'all' | '7d' | '30d' | '90d';
type SelectTarget = 'status' | 'date' | null;

const statusOptions: Array<{ label: string; value: StatusFilter }> = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Hoàn thành', value: 'completed' },
  { label: 'Đã hủy', value: 'cancelled' }
];

const dateOptions: Array<{ label: string; value: DateFilter }> = [
  { label: 'Tất cả', value: 'all' },
  { label: '7 ngày', value: '7d' },
  { label: '30 ngày', value: '30d' },
  { label: '90 ngày', value: '90d' }
];

function monthLabel(dateStr: string) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Khác';
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  return `Tháng ${month}/${d.getFullYear()}`;
}

function paymentMethodLabel(value: string | null | undefined) {
  const method = String(value || '').toUpperCase();
  if (method === 'CASH') return 'Tiền mặt';
  if (method === 'WALLET') return 'Ví';
  if (method === 'VIETQR') return 'VietQR';
  if (method === 'CARD') return 'Thẻ';
  return 'Không có dữ liệu';
}

function paymentStatusLabel(value: string | null | undefined) {
  const status = String(value || '').toUpperCase();
  if (!status) return 'Không có dữ liệu';
  if (status === 'SUCCESS' || status === 'SUCCEEDED') return 'Thành công';
  if (status === 'FAILED') return 'Thất bại';
  if (status === 'PENDING') return 'Đang xử lý';
  if (status === 'TIMEOUT') return 'Hết thời gian';
  return status;
}

function reviewStatusLabel(value: string | null | undefined) {
  const status = String(value || '').toUpperCase();
  if (!status) return 'Không có dữ liệu';
  if (status === 'SUBMITTED') return 'Đã gửi';
  if (status === 'PUBLISHED') return 'Đã duyệt';
  if (status === 'FLAGGED') return 'Đang kiểm duyệt';
  if (status === 'DELETED') return 'Đã xóa';
  return status;
}

function ratingLabel(value: number | null | undefined) {
  if (!Number.isFinite(value as number)) return 'Chưa đánh giá';
  return `${Math.round(Number(value))}/5`;
}

function formatVnd(value: number | null | undefined) {
  const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return 'Không có dữ liệu';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toISOString().slice(0, 16).replace('T', ' ');
}

function isInDateRange(item: RideHistoryItem, filter: DateFilter) {
  if (filter === 'all') return true;
  const ts = Date.parse(item.rideCreatedAt || item.date);
  if (!Number.isFinite(ts)) return false;
  const days = Number(filter.replace('d', ''));
  const maxDiffMs = days * 24 * 60 * 60 * 1000;
  return Date.now() - ts <= maxDiffMs;
}

function groupByMonth(items: RideHistoryItem[]) {
  return items.reduce<Record<string, RideHistoryItem[]>>((acc, item) => {
    const label = monthLabel(item.rideCreatedAt || item.date);
    acc[label] = acc[label] || [];
    acc[label].push(item);
    return acc;
  }, {});
}

const HistoryScreen = () => {
  const { history, loadHistory } = useCustomerStore();
  const palette = useAppPalette();
  const metrics = useScreenMetrics();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width > 768;

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [selectedRide, setSelectedRide] = useState<RideHistoryItem | null>(null);
  const [selectTarget, setSelectTarget] = useState<SelectTarget>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        await loadHistory();
      } catch {
        if (!mounted) return;
        setError('Không tải được lịch sử chuyến đi.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void fetch();
    return () => {
      mounted = false;
    };
  }, [loadHistory]);

  const displayHistory = useMemo(() => {
    const base = [...history].sort((a, b) => Date.parse(b.rideCreatedAt || b.date) - Date.parse(a.rideCreatedAt || a.date));
    return base.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      return isInDateRange(item, dateFilter);
    });
  }, [dateFilter, history, statusFilter]);

  const grouped = useMemo(() => groupByMonth(displayHistory), [displayHistory]);
  const reloadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      await loadHistory();
    } catch {
      setError('Không tải được lịch sử chuyến đi.');
    } finally {
      setLoading(false);
    }
  };

  const statusLabel = statusOptions.find((item) => item.value === statusFilter)?.label || 'Tất cả';
  const dateLabel = dateOptions.find((item) => item.value === dateFilter)?.label || 'Tất cả';

  const renderSelect = (label: string, value: string, onPress: () => void) => (
    <View style={styles.selectGroup}>
      <Text style={styles.filterLabel}>{label}</Text>
      <Pressable onPress={onPress} style={styles.selectTrigger}>
        <Text style={styles.selectValue}>{value}</Text>
        <Text style={styles.selectCaret}>▾</Text>
      </Pressable>
    </View>
  );

  const renderItem = (item: RideHistoryItem, index: number) => (
    <Pressable key={item.id} onPress={() => setSelectedRide(item)}>
      <Card style={[styles.itemCard, { backgroundColor: index % 2 === 0 ? cardA : cardB }]}>
        <View style={styles.rowBetween}>
          <Text style={styles.time}>{formatDateTime(item.rideCreatedAt || item.date)}</Text>
          <View style={[styles.statusChip, item.status === 'completed' ? styles.statusSuccess : styles.statusCancel]}>
            <Text style={[styles.statusText, item.status === 'completed' ? styles.statusTextSuccess : styles.statusTextCancel]}>
              {item.status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
            </Text>
          </View>
        </View>

        <View style={styles.routeRow}>
          <View style={styles.vehicleBadge}>
            <IconSymbol name="car.fill" size={18} color={colors.brand700} />
          </View>
          <View style={styles.routeContent}>
            <View style={styles.pointRow}>
              <IconSymbol name="pin.fill" size={10} color={pickupDot} />
              <Text style={styles.place} numberOfLines={1}>
                {item.pickup}
              </Text>
            </View>
            <View style={styles.pointRow}>
              <IconSymbol name="pin.fill" size={10} color={dropoffDot} />
              <Text style={styles.place} numberOfLines={1}>
                {item.destination}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.rowBetween}>
          <Text style={styles.price}>{formatVnd(item.amount)}</Text>
          <Text style={styles.tapHint}>Nhấn để xem chi tiết</Text>
        </View>
      </Card>
    </Pressable>
  );

  if (isDesktop) {
    return (
      <View style={[styles.desktopContainer, { backgroundColor: palette.bg }]}>
        {/* Left Column - History List */}
        <View style={[styles.desktopLeftColumn, { borderRightColor: palette.border }]}>
          <View style={[styles.desktopHeader, { borderBottomColor: palette.border }]}>
            <Text style={[styles.title, { color: palette.text, marginBottom: 0 }]}>Lịch sử chuyến đi</Text>
            <View style={styles.filterInlineRow}>
              {renderSelect('Trạng thái', statusLabel, () => setSelectTarget('status'))}
              {renderSelect('Thời gian', dateLabel, () => setSelectTarget('date'))}
            </View>
          </View>
          
          <ScrollView style={styles.desktopListScroll} contentContainerStyle={styles.desktopListContent}>
            {loading ? (
              <View style={styles.loadingList}>
                <SkeletonBlock height={86} />
                <SkeletonBlock height={86} />
                <SkeletonBlock height={86} />
              </View>
            ) : error ? (
              <StateView type="error" title="Không tải được lịch sử" message={error} actionLabel="Thử lại" onAction={() => void reloadHistory()} />
            ) : displayHistory.length === 0 ? (
              <StateView type="empty" title="Chưa có chuyến đi phù hợp" message="Thử thay đổi bộ lọc thời gian hoặc trạng thái." />
            ) : (
              Object.entries(grouped).map(([label, items]) => (
                <View key={label} style={styles.monthBlock}>
                  <Text style={[styles.month, { color: palette.muted }]}>{label}</Text>
                  {items.map((it, idx) => (
                    <Pressable key={it.id} onPress={() => setSelectedRide(it)}>
                      <Card style={[
                        styles.itemCard, 
                        { backgroundColor: idx % 2 === 0 ? cardA : cardB },
                        selectedRide?.id === it.id && styles.selectedItemCard
                      ]}>
                        <View style={styles.rowBetween}>
                          <Text style={styles.time}>{formatDateTime(it.rideCreatedAt || it.date)}</Text>
                          <View style={[styles.statusChip, it.status === 'completed' ? styles.statusSuccess : styles.statusCancel]}>
                            <Text style={[styles.statusText, it.status === 'completed' ? styles.statusTextSuccess : styles.statusTextCancel]}>
                              {it.status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.routeRow}>
                          <View style={styles.vehicleBadge}>
                            <IconSymbol name="car.fill" size={18} color={colors.brand700} />
                          </View>
                          <View style={styles.routeContent}>
                            <View style={styles.pointRow}>
                              <IconSymbol name="pin.fill" size={10} color={pickupDot} />
                              <Text style={[styles.place, { color: colors.text }]} numberOfLines={1}>
                                {it.pickup}
                              </Text>
                            </View>
                            <View style={styles.pointRow}>
                              <IconSymbol name="pin.fill" size={10} color={dropoffDot} />
                              <Text style={[styles.place, { color: colors.text }]} numberOfLines={1}>
                                {it.destination}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={styles.rowBetween}>
                          <Text style={styles.price}>{formatVnd(it.amount)}</Text>
                          <IconSymbol name="chevron.right" size={14} color={colors.brand700} />
                        </View>
                      </Card>
                    </Pressable>
                  ))}
                </View>
              ))
            )}
          </ScrollView>
        </View>

        {/* Right Column - Ride Details / Invoice */}
        <View style={styles.desktopRightColumn}>
          {selectedRide ? (
            <ScrollView style={styles.desktopDetailScroll} contentContainerStyle={styles.desktopDetailContent}>
              <View style={styles.invoiceHeader}>
                <View>
                  <Text style={[styles.invoiceTitle, { color: palette.text }]}>Chi tiết chuyến đi</Text>
                  <Text style={[styles.invoiceSubtitle, { color: palette.muted }]}>Mã chuyến đi: #{selectedRide.id}</Text>
                </View>
                <View style={[styles.invoiceStatusBadge, selectedRide.status === 'completed' ? styles.statusSuccess : styles.statusCancel]}>
                  <Text style={[styles.statusText, selectedRide.status === 'completed' ? styles.statusTextSuccess : styles.statusTextCancel]}>
                    {selectedRide.status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
                  </Text>
                </View>
              </View>

              <View style={styles.desktopDetailGrid}>
                {/* Section 1: Overview */}
                <View style={[styles.detailSection, { backgroundColor: palette.card }]}>
                  <Text style={[styles.sectionTitle, { color: palette.text }]}>Tổng quan chuyến đi</Text>
                  <View style={styles.detailGridRow}>
                    <View style={styles.detailGridCol}>
                      <Text style={[styles.detailLabel, { color: palette.muted }]}>Ngày tạo</Text>
                      <Text style={[styles.detailValueText, { color: palette.text }]}>{formatDateTime(selectedRide.rideCreatedAt || selectedRide.date)}</Text>
                    </View>
                    <View style={styles.detailGridCol}>
                      <Text style={[styles.detailLabel, { color: palette.muted }]}>Mã booking</Text>
                      <Text style={[styles.detailValueText, { color: palette.text }]}>{selectedRide.bookingId || 'N/A'}</Text>
                    </View>
                  </View>
                  <View style={styles.detailGridRow}>
                    <View style={styles.detailGridCol}>
                      <Text style={[styles.detailLabel, { color: palette.muted }]}>Cập nhật lần cuối</Text>
                      <Text style={[styles.detailValueText, { color: palette.text }]}>{formatDateTime(selectedRide.rideUpdatedAt)}</Text>
                    </View>
                    <View style={styles.detailGridCol}>
                      <Text style={[styles.detailLabel, { color: palette.muted }]}>Trạng thái hệ thống</Text>
                      <Text style={[styles.detailValueText, { color: palette.text }]}>{selectedRide.rideStatusRaw || selectedRide.status}</Text>
                    </View>
                  </View>
                </View>

                {/* Section 2: Route */}
                <View style={[styles.detailSection, { backgroundColor: palette.card }]}>
                  <Text style={[styles.sectionTitle, { color: palette.text }]}>Thông tin lộ trình</Text>
                  <View style={styles.routeTimeline}>
                    <View style={styles.timelineItem}>
                      <IconSymbol name="pin.fill" size={14} color={pickupDot} />
                      <View style={styles.timelineTextWrap}>
                        <Text style={[styles.timelineLabel, { color: palette.muted }]}>Điểm đón</Text>
                        <Text style={[styles.timelineValue, { color: palette.text }]}>{selectedRide.pickup}</Text>
                      </View>
                    </View>
                    <View style={styles.timelineItem}>
                      <IconSymbol name="pin.fill" size={14} color={dropoffDot} />
                      <View style={styles.timelineTextWrap}>
                        <Text style={[styles.timelineLabel, { color: palette.muted }]}>Điểm đến</Text>
                        <Text style={[styles.timelineValue, { color: palette.text }]}>{selectedRide.destination}</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Section 3: Driver */}
                <View style={[styles.detailSection, { backgroundColor: palette.card }]}>
                  <Text style={[styles.sectionTitle, { color: palette.text }]}>Tài xế & Phương tiện</Text>
                  {selectedRide.driverName ? (
                    <View style={styles.driverInfoBlock}>
                      <View style={styles.driverAvatarMock}>
                        <IconSymbol name="person.crop.circle.fill" size={48} color={palette.brand600} />
                      </View>
                      <View style={styles.driverDetails}>
                        <Text style={[styles.driverNameText, { color: palette.text }]}>{selectedRide.driverName}</Text>
                        <Text style={[styles.driverPhoneText, { color: palette.muted }]}>{selectedRide.driverPhone}</Text>
                        <View style={styles.vehicleInfoRow}>
                          <Text style={[styles.vehicleBadgeText, { backgroundColor: 'rgba(255,90,31,0.1)' }]}>
                            {selectedRide.vehicleType}
                          </Text>
                          <Text style={[styles.plateNumberText, { color: palette.text }]}>
                            {selectedRide.plateNumber}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ) : (
                    <Text style={[styles.detailLine, { color: palette.muted }]}>Không có thông tin tài xế.</Text>
                  )}
                </View>

                {/* Section 4: Payment Invoice */}
                <View style={[styles.detailSection, { backgroundColor: palette.card, borderLeftWidth: 4, borderLeftColor: colors.brand600 }]}>
                  <Text style={[styles.sectionTitle, { color: palette.text }]}>Hóa đơn thanh toán</Text>
                  <View style={styles.receiptLine}>
                    <Text style={[styles.receiptLabel, { color: palette.muted }]}>Cước phí cơ bản</Text>
                    <Text style={[styles.receiptValue, { color: palette.text }]}>{formatVnd(selectedRide.paymentAmount)}</Text>
                  </View>
                  <View style={styles.receiptLine}>
                    <Text style={[styles.receiptLabel, { color: palette.muted }]}>Phương thức</Text>
                    <Text style={[styles.receiptValue, { color: palette.text, fontWeight: '700' }]}>
                      {paymentMethodLabel(selectedRide.paymentMethod)}
                    </Text>
                  </View>
                  <View style={styles.receiptLine}>
                    <Text style={[styles.receiptLabel, { color: palette.muted }]}>Trạng thái giao dịch</Text>
                    <Text style={[styles.receiptValue, { color: colors.success, fontWeight: '700' }]}>
                      {paymentStatusLabel(selectedRide.paymentStatus)}
                    </Text>
                  </View>
                  <View style={styles.receiptDivider} />
                  <View style={styles.receiptTotalLine}>
                    <Text style={[styles.receiptTotalLabel, { color: palette.text }]}>Tổng tiền đã thanh toán</Text>
                    <Text style={[styles.receiptTotalValue, { color: colors.brand700 }]}>{formatVnd(selectedRide.amount)}</Text>
                  </View>
                </View>

                {/* Section 5: Review & Feedback */}
                {selectedRide.reviewRating !== undefined && selectedRide.reviewRating !== null ? (
                  <View style={[styles.detailSection, { backgroundColor: palette.card }]}>
                    <Text style={[styles.sectionTitle, { color: palette.text }]}>Đánh giá dịch vụ</Text>
                    <View style={styles.ratingStarsRow}>
                      <Text style={[styles.ratingStarsLabel, { color: palette.muted }]}>Số sao:</Text>
                      <View style={styles.starsWrap}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <IconSymbol 
                            key={i} 
                            name="star.fill" 
                            size={18} 
                            color={i < (selectedRide.reviewRating || 0) ? '#FFC107' : palette.border} 
                          />
                        ))}
                      </View>
                      <Text style={[styles.ratingStarsText, { color: palette.text }]}>
                        ({ratingLabel(selectedRide.reviewRating)})
                      </Text>
                    </View>
                    {selectedRide.reviewComment ? (
                      <View style={[styles.commentBlock, { backgroundColor: palette.surface2 }]}>
                        <Text style={[styles.commentText, { color: palette.text }]}>"{selectedRide.reviewComment}"</Text>
                      </View>
                    ) : null}
                    {selectedRide.reviewTipAmount ? (
                      <View style={styles.receiptLine}>
                        <Text style={[styles.receiptLabel, { color: palette.muted }]}>Tip thêm tài xế</Text>
                        <Text style={[styles.receiptValue, { color: palette.text }]}>{formatVnd(selectedRide.reviewTipAmount)}</Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </ScrollView>
          ) : (
            <View style={styles.desktopEmptyDetails}>
              <IconSymbol name="info.circle" size={48} color={palette.border} />
              <Text style={[styles.emptyDetailsTitle, { color: palette.text }]}>Chưa chọn chuyến đi</Text>
              <Text style={[styles.emptyDetailsDesc, { color: palette.muted }]}>
                Vui lòng chọn một chuyến đi từ danh sách bên trái để xem hóa đơn và thông tin chi tiết.
              </Text>
            </View>
          )}
        </View>

        {/* Filters dropdown list container (desktop modal layer) */}
        <Modal visible={Boolean(selectTarget)} transparent animationType="fade" onRequestClose={() => setSelectTarget(null)}>
          <Pressable style={styles.selectOverlay} onPress={() => setSelectTarget(null)}>
            <Pressable style={styles.selectPanel} onPress={() => {}}>
              <Text style={styles.selectTitle}>{selectTarget === 'status' ? 'Chọn trạng thái' : 'Chọn thời gian'}</Text>
              {(selectTarget === 'status' ? statusOptions : dateOptions).map((option) => (
                <Pressable
                  key={option.value}
                  onPress={() => {
                    if (selectTarget === 'status') {
                      setStatusFilter(option.value as StatusFilter);
                    } else {
                      setDateFilter(option.value as DateFilter);
                    }
                    setSelectTarget(null);
                  }}
                  style={styles.selectOption}
                >
                  <Text style={styles.selectOptionText}>{option.label}</Text>
                </Pressable>
              ))}
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    );
  }

  return (
    <>
      <ScrollView style={[styles.container, { backgroundColor: palette.bg }]} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Lịch sử chuyến đi</Text>
          <View style={styles.filtersBlock}>
            <View style={styles.filterInlineRow}>
              {renderSelect('Trạng thái', statusLabel, () => setSelectTarget('status'))}
              {renderSelect('Thời gian', dateLabel, () => setSelectTarget('date'))}
            </View>
          </View>
        </View>

        <View style={[styles.body, { paddingHorizontal: metrics.horizontalPadding }]}>
          {loading ? (
            <View style={styles.loadingList}>
              <SkeletonBlock height={86} />
              <SkeletonBlock height={86} />
              <SkeletonBlock height={86} />
            </View>
          ) : error ? (
            <StateView type="error" title="Không tải được lịch sử" message={error} actionLabel="Thử lại" onAction={() => void reloadHistory()} />
          ) : displayHistory.length === 0 ? (
            <StateView type="empty" title="Chưa có chuyến đi phù hợp" message="Thử thay đổi bộ lọc thời gian hoặc trạng thái." />
          ) : (
            Object.entries(grouped).map(([label, items]) => (
              <View key={label} style={styles.monthBlock}>
                <Text style={styles.month}>{label}</Text>
                {items.map((it, idx) => renderItem(it, idx))}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={Boolean(selectedRide)} transparent animationType="slide" onRequestClose={() => setSelectedRide(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalPanel}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chi tiết chuyến đi</Text>
              <Pressable onPress={() => setSelectedRide(null)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>Đóng</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.modalScroll}>
              {selectedRide ? (
                <View style={styles.detailSectionWrap}>
                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Tổng quan</Text>
                    <Text style={styles.detailLine}>Mã chuyến đi: {selectedRide.id}</Text>
                    <Text style={styles.detailLine}>Mã ride ngoài hệ thống: {selectedRide.externalRideId || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Mã booking: {selectedRide.bookingId || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Mã khách hàng: {selectedRide.riderId || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Trạng thái: {selectedRide.rideStatusRaw || selectedRide.status}</Text>
                    <Text style={styles.detailLine}>Cập nhật trạng thái: {formatDateTime(selectedRide.rideStatusUpdatedAt)}</Text>
                    <Text style={styles.detailLine}>Ngày tạo: {formatDateTime(selectedRide.rideCreatedAt || selectedRide.date)}</Text>
                    <Text style={styles.detailLine}>Cập nhật: {formatDateTime(selectedRide.rideUpdatedAt)}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Lộ trình</Text>
                    <Text style={styles.detailLine}>Điểm đón: {selectedRide.pickup}</Text>
                    <Text style={styles.detailLine}>Điểm đến: {selectedRide.destination}</Text>
                    <Text style={styles.detailLine}>
                      Tọa độ đón: {selectedRide.pickupLat ?? '-'}, {selectedRide.pickupLng ?? '-'}
                    </Text>
                    <Text style={styles.detailLine}>
                      Tọa độ đến: {selectedRide.dropoffLat ?? '-'}, {selectedRide.dropoffLng ?? '-'}
                    </Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Tài xế</Text>
                    <Text style={styles.detailLine}>Mã tài xế: {selectedRide.driverId || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Tên tài xế: {selectedRide.driverName || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Số điện thoại: {selectedRide.driverPhone || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Loại xe: {selectedRide.vehicleType || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Biển số: {selectedRide.plateNumber || 'Không có dữ liệu'}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Thanh toán</Text>
                    <Text style={styles.detailLine}>Mã thanh toán: {selectedRide.paymentId || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Phương thức: {paymentMethodLabel(selectedRide.paymentMethod)}</Text>
                    <Text style={styles.detailLine}>Trạng thái: {paymentStatusLabel(selectedRide.paymentStatus)}</Text>
                    <Text style={styles.detailLine}>
                      Số tiền: {formatVnd(selectedRide.paymentAmount)} {selectedRide.paymentCurrency || ''}
                    </Text>
                    <Text style={styles.detailLine}>Ngày tạo: {formatDateTime(selectedRide.paymentCreatedAt)}</Text>
                    <Text style={styles.detailLine}>Ngày cập nhật: {formatDateTime(selectedRide.paymentUpdatedAt)}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Đánh giá</Text>
                    <Text style={styles.detailLine}>Mã đánh giá: {selectedRide.reviewId || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Số sao: {ratingLabel(selectedRide.reviewRating)}</Text>
                    <Text style={styles.detailLine}>Trạng thái: {reviewStatusLabel(selectedRide.reviewStatus)}</Text>
                    <Text style={styles.detailLine}>Bình luận: {selectedRide.reviewComment || 'Không có dữ liệu'}</Text>
                    <Text style={styles.detailLine}>Tip: {formatVnd(selectedRide.reviewTipAmount)}</Text>
                    <Text style={styles.detailLine}>Ngày tạo: {formatDateTime(selectedRide.reviewCreatedAt)}</Text>
                    <Text style={styles.detailLine}>Ngày cập nhật: {formatDateTime(selectedRide.reviewUpdatedAt)}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Tổng tiền chuyến đi</Text>
                    <Text style={styles.totalAmount}>{formatVnd(selectedRide.amount)}</Text>
                  </View>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(selectTarget)} transparent animationType="fade" onRequestClose={() => setSelectTarget(null)}>
        <Pressable style={styles.selectOverlay} onPress={() => setSelectTarget(null)}>
          <Pressable style={styles.selectPanel} onPress={() => {}}>
            <Text style={styles.selectTitle}>{selectTarget === 'status' ? 'Chọn trạng thái' : 'Chọn thời gian'}</Text>
            {(selectTarget === 'status' ? statusOptions : dateOptions).map((option) => (
              <Pressable
                key={option.value}
                onPress={() => {
                  if (selectTarget === 'status') {
                    setStatusFilter(option.value as StatusFilter);
                  } else {
                    setDateFilter(option.value as DateFilter);
                  }
                  setSelectTarget(null);
                }}
                style={styles.selectOption}
              >
                <Text style={styles.selectOptionText}>{option.label}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { paddingBottom: spacing.xl },
  header: {
    backgroundColor: colors.brand600,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  title: { ...typography.h2, color: colors.white, marginBottom: spacing.sm },
  filtersBlock: { gap: spacing.xs },
  filterInlineRow: { flexDirection: 'row', gap: spacing.sm },
  selectGroup: { flex: 1, gap: spacing.xs },
  filterLabel: { ...typography.caption, color: colors.white, fontWeight: '700' },
  selectTrigger: {
    borderRadius: 12,
    borderColor: colors.white,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  selectValue: { ...typography.body, color: colors.white, fontWeight: '600' },
  selectCaret: { ...typography.caption, color: colors.white, fontWeight: '700' },
  body: { paddingTop: spacing.md },
  loadingList: { gap: spacing.sm },
  emptyText: { ...typography.body, color: colors.muted, marginTop: spacing.md },
  monthBlock: { marginTop: spacing.lg, gap: spacing.sm },
  month: { ...typography.body, fontWeight: '700', color: colors.muted, marginTop: spacing.sm },
  itemCard: { gap: spacing.sm, padding: spacing.md, borderRadius: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  time: { ...typography.body, color: colors.muted },
  statusChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999
  },
  statusSuccess: { backgroundColor: '#E7F7EC' },
  statusCancel: { backgroundColor: '#FEE8E6' },
  statusText: { ...typography.caption, fontWeight: '700' },
  statusTextSuccess: { color: '#1F9254' },
  statusTextCancel: { color: colors.danger },
  routeRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  routeContent: { flex: 1, gap: spacing.xs },
  vehicleBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,90,31,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2
  },
  pointRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  place: { ...typography.body, color: colors.text, flex: 1 },
  price: { ...typography.h2, color: colors.brand700 },
  tapHint: { ...typography.caption, color: colors.muted, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.32)',
    justifyContent: 'flex-end'
  },
  modalPanel: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '88%',
    padding: spacing.lg
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  modalTitle: { ...typography.h2, color: colors.text },
  closeBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs
  },
  closeBtnText: { ...typography.caption, color: colors.text, fontWeight: '700' },
  modalScroll: { marginTop: spacing.xs },
  detailSectionWrap: { gap: spacing.sm, paddingBottom: spacing.xl },
  detailSection: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
    backgroundColor: colors.surface2
  },
  sectionTitle: { ...typography.body, color: colors.text, fontWeight: '700' },
  detailLine: { ...typography.body, color: colors.muted },
  totalAmount: { ...typography.title, color: colors.brand700 },
  selectOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl
  },
  selectPanel: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md
  },
  selectTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.xs
  },
  selectOption: {
    paddingVertical: spacing.sm
  },
  selectOptionText: { ...typography.body, color: colors.text },
  desktopContainer: {
    flex: 1,
    flexDirection: 'row',
    height: '100%',
    width: '100%',
  },
  desktopLeftColumn: {
    width: 440,
    height: '100%',
    borderRightWidth: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  desktopHeader: {
    padding: spacing.xl,
    borderBottomWidth: 1,
    gap: spacing.md,
  },
  desktopListScroll: {
    flex: 1,
  },
  desktopListContent: {
    padding: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  selectedItemCard: {
    borderWidth: 2,
    borderColor: colors.brand600,
  },
  desktopRightColumn: {
    flex: 1,
    height: '100%',
    backgroundColor: 'transparent',
  },
  desktopDetailScroll: {
    flex: 1,
  },
  desktopDetailContent: {
    padding: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  invoiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  invoiceTitle: {
    ...typography.h2,
    fontWeight: '800',
  },
  invoiceSubtitle: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
  invoiceStatusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
  },
  desktopDetailGrid: {
    gap: spacing.md,
  },
  detailGridRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  detailGridCol: {
    flex: 1,
    gap: spacing.xs,
  },
  detailLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
  detailValueText: {
    ...typography.body,
    fontWeight: '700',
  },
  routeTimeline: {
    gap: spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  timelineTextWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  timelineLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
  timelineValue: {
    ...typography.body,
    fontWeight: '700',
  },
  driverInfoBlock: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  driverAvatarMock: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverDetails: {
    flex: 1,
    gap: spacing.xs,
  },
  driverNameText: {
    ...typography.body,
    fontWeight: '700',
  },
  driverPhoneText: {
    ...typography.caption,
  },
  vehicleInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  vehicleBadgeText: {
    ...typography.caption,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
    color: colors.brand700,
    fontWeight: '700',
  },
  plateNumberText: {
    ...typography.body,
    fontWeight: '700',
  },
  receiptLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  receiptLabel: {
    ...typography.body,
  },
  receiptValue: {
    ...typography.body,
  },
  receiptDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  receiptTotalLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  receiptTotalLabel: {
    ...typography.body,
    fontWeight: '800',
  },
  receiptTotalValue: {
    ...typography.h2,
    fontWeight: '800',
  },
  ratingStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  ratingStarsLabel: {
    ...typography.body,
  },
  starsWrap: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  ratingStarsText: {
    ...typography.body,
    fontWeight: '700',
  },
  commentBlock: {
    borderRadius: 8,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  commentText: {
    ...typography.body,
    fontStyle: 'italic',
  },
  desktopEmptyDetails: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  emptyDetailsTitle: {
    ...typography.h2,
    fontWeight: '700',
  },
  emptyDetailsDesc: {
    ...typography.body,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 20,
  }
});

export default HistoryScreen;
