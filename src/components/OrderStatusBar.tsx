import { formatOrderStatus } from "@/lib/orderRules";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const STEPS = [
  { key: "approved", label: "Accepted" },
  { key: "making", label: "Making" },
  { key: "completed", label: "Ready" },
] as const;

type Props = {
  status?: string | null;
  interactive?: boolean;
  disabled?: boolean;
  onAccept?: () => void;
  onMaking?: () => void;
  onReady?: () => void;
  onCancel?: () => void;
};

function stepReached(status: string, key: string) {
  if (status === "cancelled" || status === "canceled" || status === "rejected") {
    return false;
  }
  if (key === "approved") {
    return ["approved", "making", "completed"].includes(status);
  }
  if (key === "making") {
    return ["making", "completed"].includes(status);
  }
  if (key === "completed") {
    return status === "completed";
  }
  return false;
}

export default function OrderStatusBar({
  status,
  interactive = false,
  disabled = false,
  onAccept,
  onMaking,
  onReady,
  onCancel,
}: Props) {
  const normalized = (status ?? "pending").toLowerCase();
  const canceled =
    normalized === "cancelled" ||
    normalized === "canceled" ||
    normalized === "rejected";

  return (
    <View style={styles.wrap}>
      <View style={styles.steps}>
        {STEPS.map((step, index) => {
          const active = stepReached(normalized, step.key);
          return (
            <View key={step.key} style={styles.stepItem}>
              <View style={[styles.dot, active && styles.dotActive]} />
              {index < STEPS.length - 1 ? (
                <View style={[styles.line, active && styles.lineActive]} />
              ) : null}
              <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>
                {step.label}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={[styles.current, canceled && styles.currentCanceled]}>
        {formatOrderStatus(normalized)}
      </Text>
      {interactive ? (
        <View style={styles.actions}>
          <Pressable
            testID="admin-status-accept"
            style={[styles.actionBtn, styles.acceptBtn, disabled && styles.disabled]}
            onPress={onAccept}
            disabled={disabled || normalized !== "pending"}
          >
            <Text style={styles.actionText}>Accept</Text>
          </Pressable>
          <Pressable
            testID="admin-status-making"
            style={[styles.actionBtn, styles.makingBtn, disabled && styles.disabled]}
            onPress={onMaking}
            disabled={disabled || normalized !== "approved"}
          >
            <Text style={styles.actionText}>Start making</Text>
          </Pressable>
          <Pressable
            testID="admin-status-ready"
            style={[styles.actionBtn, styles.readyBtn, disabled && styles.disabled]}
            onPress={onReady}
            disabled={
              disabled || (normalized !== "making" && normalized !== "approved")
            }
          >
            <Text style={styles.actionText}>Ready for pickup</Text>
          </Pressable>
          <Pressable
            testID="admin-status-cancel"
            style={[styles.actionBtn, styles.cancelBtn, disabled && styles.disabled]}
            onPress={onCancel}
            disabled={
              disabled ||
              normalized === "completed" ||
              canceled
            }
          >
            <Text style={styles.actionText}>Cancel</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 10,
    gap: 8,
  },
  steps: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stepItem: {
    flex: 1,
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#D9CBB8",
  },
  dotActive: {
    backgroundColor: "#2F7A44",
  },
  line: {
    position: "absolute",
    top: 4,
    left: "60%",
    right: "-40%",
    height: 2,
    backgroundColor: "#D9CBB8",
  },
  lineActive: {
    backgroundColor: "#2F7A44",
  },
  stepLabel: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: "700",
    color: "#7A6A5A",
  },
  stepLabelActive: {
    color: "#2F7A44",
  },
  current: {
    fontSize: 13,
    fontWeight: "800",
    color: "#3B2A1A",
  },
  currentCanceled: {
    color: "#B6402E",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  acceptBtn: { backgroundColor: "#2F7A44" },
  makingBtn: { backgroundColor: "#C47A1A" },
  readyBtn: { backgroundColor: "#4C6FAE" },
  cancelBtn: { backgroundColor: "#B6402E" },
  disabled: { opacity: 0.4 },
  actionText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 12,
  },
});
