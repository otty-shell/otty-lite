// Lite Kit: React copies of the otty-ui-kit components with the same names.
// Import "./base.css" (or any component, which pulls in kit.css) for the styles.

export { Chip, type ChipProps } from "./Chip";
export { Divider, type DividerProps } from "./Divider";
export { Glyph, type GlyphName, type GlyphProps, type KitIcon } from "./Glyph";
export { Icon, type IconName, type IconProps } from "./Icon";
export { IconButton, type IconButtonProps, type IconButtonSize, type IconTone } from "./IconButton";
export { Kbd, type KbdProps } from "./Kbd";
export { IconChip, IconChips, type IconChipProps, type IconChipsProps } from "./IconChip";
export { LetterIcon, type LetterIconProps } from "./LetterIcon";
export { SmallText, type SmallTextProps } from "./SmallText";
export { BodyText, type BodyTextProps } from "./BodyText";
export { EllipsisText, type EllipsisTextProps } from "./EllipsisText";
export { Surface, type SurfaceKind, type SurfaceProps } from "./Surface";
export { Scrollbar, type ScrollDirection, type ScrollbarProps, type ScrollerPlace } from "./Scrollbar";
export type { KitFont } from "./font";
export { Menu, type MenuEntry, type MenuProps } from "./Menu";
export { ContextMenu, type ContextMenuProps, type MenuPlace } from "./ContextMenu";
export { ModeSwitcher, type ModeSwitcherMore, type ModeSwitcherProps, type ModeTab } from "./ModeSwitcher";
export { ModeMenu, type ModeMenuProps, type ModeMenuSection, type ModePin, type ModeRow } from "./ModeMenu";
export { NotificationList, type NotificationListProps, type NotificationRow } from "./NotificationList";
export { PanelStack, type PanelStackProps, type StackedSection } from "./PanelStack";
export { ScreenArea, type ScreenAreaProps } from "./ScreenArea";
export { OttyWindow, TitleBar, type OttyWindowProps, type TitleBarButton, type TitleBarProps } from "./OttyWindow";
export { PaneHeader, type PaneHeaderProps } from "./PaneHeader";
export { PanelSection, type PanelSectionProps } from "./PanelSection";
export { SessionGroup, type SessionGroupProps } from "./SessionGroup";
export { SessionRow, type SessionRowProps, type SessionTone } from "./SessionRow";
export { Split, type SplitProps } from "./Split";
export { Spinner, type SpinnerProps } from "./Spinner";
export { SplitButton, type SplitButtonProps } from "./SplitButton";
export { StatusBar, type StatusBarProps, type StatusItem } from "./StatusBar";
export { TargetDot, type TargetDotProps, type TargetKind } from "./TargetDot";
export { TitleSearch, type TitleSearchProps } from "./TitleSearch";
export { Tooltip, type TooltipProps, type TooltipRow, type TooltipText } from "./Tooltip";
export { TreeRow, type TreeRowProps } from "./TreeRow";

// Containers mode (issue 09).
export { Button, type ButtonKind, type ButtonProps, type ButtonSize } from "./Button";
export {
  DataTable,
  cell,
  type CellPart,
  type ColumnAlign,
  type DataTableProps,
  type SortDirection,
  type TableCell,
  type TableColumn,
  type TableRow,
} from "./DataTable";
export { DataTree, type DataRow, type DataTreePart, type DataTreeProps } from "./DataTree";
export { InspectorHeader, type InspectorHeaderProps } from "./InspectorHeader";
export { InspectorTabs, type InspectorTabsProps } from "./InspectorTabs";
export { KeyValueEntryView, KeyValueList, type KeyValueEntry, type KeyValueListProps } from "./KeyValueList";
export { KeyValueField, type KeyValueFieldProps, type KeyValueFieldRow } from "./KeyValueField";
export { LogView, type LogViewProps } from "./LogView";
export { StatusBadge, type StatusBadgeProps, type StatusTone } from "./StatusBadge";
export { Switch, type SwitchProps } from "./Switch";
export { Tag, WarnTag, type TagProps } from "./Tag";
export { TagRow, type TagRowProps } from "./TagRow";
export { TagSearchField, type SuggestionKind, type TagSearchFieldProps, type TagSuggestion } from "./TagSearchField";
export { OverflowMenu, Toolbar, type OverflowMenuProps, type ToolbarItem, type ToolbarProps } from "./Toolbar";
export { SearchField, type SearchFieldProps } from "./SearchField";
export { CommandPalette, type CommandPaletteProps, type PaletteHint, type PaletteItem } from "./CommandPalette";
export { WrappedText, type Value, type ValuePart, type WrappedTextProps } from "./WrappedText";

// Forms: the Run container form.
export { FieldLabel, InputBox, TextField, type FieldLabelProps, type InputBoxProps, type TextFieldProps } from "./TextField";
export { FormPage, FormSection, type FormPageProps, type FormSectionProps } from "./FormPage";
export { MappingField, type MappingFieldProps, type MappingRow } from "./MappingField";
export { ProgressLine, type ProgressLineProps } from "./ProgressLine";
export { ReadOnlyField, type ReadOnlyFieldProps } from "./ReadOnlyField";
export { SettingRow, type SettingRowProps } from "./SettingRow";
export { Segmented, type SegmentedProps } from "./Segmented";
export { TokenField, type TokenFieldProps } from "./TokenField";

// Agents mode.
export { DayBars, type DayBar, type DayBarsProps } from "./DayBars";
export { ConfirmDialog, type ConfirmDialogProps } from "./ConfirmDialog";
export { Dialog, type DialogProps } from "./Dialog";
export { HeadingRow, type HeadingRowProps } from "./HeadingRow";
export { DetailsHeader, type DetailsHeaderProps, type DetailsHeaderTag } from "./DetailsHeader";
export { DetailsPage, type DetailsPageProps } from "./DetailsPage";
export { NoteSelect, type NoteSelectOption, type NoteSelectProps } from "./NoteSelect";
export { ProgressBar, type ProgressBarProps } from "./ProgressBar";

// Cards, notices and command boxes.
export { ActionTile, type ActionTileProps } from "./ActionTile";
export { Card, CardRule, type CardProps, type CardRuleProps, type CardTone } from "./Card";
export { CommandBox, type CommandBoxProps } from "./CommandBox";
export { EmptyCard, MutedLogo, type EmptyCardProps, type MutedLogoProps } from "./EmptyCard";
export { FloatingNote, type FloatingNotePart, type FloatingNoteProps } from "./FloatingNote";
export { Notice, type NoticeProps, type NoticeTone } from "./Notice";
export { OptionCard, type OptionCardProps } from "./OptionCard";
