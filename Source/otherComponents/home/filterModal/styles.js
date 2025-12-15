import { COLORS, Height } from "@constants/index";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Height(16),
    paddingVertical: Height(12),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: Height(16),
    fontWeight: '600',
    color: COLORS.text,
  },
  closeButton: {
    padding: Height(4),
  },
  resetButton: {
    padding: Height(4),
  },
  resetText: {
    color: COLORS.green,
    fontSize: Height(14),
    fontWeight: '600',
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Height(12),
    gap: Height(6),
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.green,
  },
  tabText: {
    fontSize: Height(14),
    color: COLORS.gray,
    fontWeight: '500',
  },
  activeTabText: {
    color: COLORS.green,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
    padding: Height(16),
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Height(12),
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  selectedOption: {
    backgroundColor: '#F0F9F4',
  },
  optionText: {
    fontSize: Height(14),
    color: COLORS.text,
  },
  selectedOptionText: {
    color: COLORS.green,
    fontWeight: '600',
  },
  filterSection: {
    marginBottom: Height(20),
  },
  sectionTitle: {
    fontSize: Height(16),
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: Height(12),
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Height(8),
    gap: Height(12),
  },
  checkbox: {
    width: Height(18),
    height: Height(18),
    borderWidth: 2,
    borderColor: COLORS.gray,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    width: Height(10),
    height: Height(10),
    backgroundColor: COLORS.green,
    borderRadius: 2,
  },
  checkboxText: {
    flex: 1,
    fontSize: Height(14),
    color: COLORS.text,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Height(16),
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: Height(12),
  },
  footerInfo: {
    flex: 1,
  },
  resultsText: {
    fontSize: Height(14),
    color: COLORS.gray,
  },
  applyButton: {
    backgroundColor: COLORS.green,
    paddingHorizontal: Height(24),
    paddingVertical: Height(12),
    borderRadius: 8,
    minWidth: Height(120),
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: Height(14),
    fontWeight: '600',
    textAlign: 'center',
  },
});