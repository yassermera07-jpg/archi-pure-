
package com.archipure.app;

import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.material.bottomsheet.BottomSheetDialog;

@CapacitorPlugin(name = "NativeLanguagePicker")
public class NativeLanguagePickerPlugin extends Plugin {

    private static final int DARK = Color.rgb(36, 37, 33);
    private static final int GOLD = Color.rgb(182, 155, 112);
    private static final int IVORY = Color.rgb(245, 244, 240);
    private static final int MUTED = Color.rgb(119, 118, 111);
    private static final int LINE = Color.rgb(222, 219, 211);

    @PluginMethod
    public void present(PluginCall call) {
        String current = call.getString("currentLanguage", "en");

        getActivity().runOnUiThread(() -> {
            BottomSheetDialog dialog =
                new BottomSheetDialog(getActivity());

            LinearLayout content = new LinearLayout(getActivity());
            content.setOrientation(LinearLayout.VERTICAL);
            content.setPadding(dp(24), dp(24), dp(24), dp(30));

            GradientDrawable background = new GradientDrawable();
            background.setColor(IVORY);
            background.setCornerRadii(new float[] {
                dp(22), dp(22), dp(22), dp(22),
                0, 0, 0, 0
            });
            content.setBackground(background);

            TextView title = new TextView(getActivity());
            title.setText("Choose language");
            title.setTextColor(DARK);
            title.setTextSize(19);
            title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
            title.setPadding(0, 0, 0, dp(6));
            content.addView(title);

            TextView subtitle = new TextView(getActivity());
            subtitle.setText("Select your preferred language");
            subtitle.setTextColor(MUTED);
            subtitle.setTextSize(13);
            subtitle.setPadding(0, 0, 0, dp(20));
            content.addView(subtitle);

            View divider = new View(getActivity());
            divider.setBackgroundColor(LINE);
            content.addView(divider, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, dp(1)
            ));

            String[] codes = {"en", "fr", "ar"};
            String[] labels = {"English", "Français", "العربية"};

            final String[] selected = {current};

            for (int i = 0; i < codes.length; i++) {
                final String code = codes[i];

                LinearLayout row = new LinearLayout(getActivity());
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setGravity(Gravity.CENTER_VERTICAL);
                row.setPadding(dp(14), 0, dp(14), 0);
                row.setMinimumHeight(dp(58));

                if (code.equals(current)) {
                    GradientDrawable active = new GradientDrawable();
                    active.setColor(Color.rgb(237, 232, 222));
                    active.setCornerRadius(dp(9));
                    row.setBackground(active);
                }

                TextView label = new TextView(getActivity());
                label.setText(labels[i]);
                label.setTextColor(code.equals(current) ? GOLD : DARK);
                label.setTextSize(15);
                label.setTypeface(
                    Typeface.DEFAULT,
                    code.equals(current) ? Typeface.BOLD : Typeface.NORMAL
                );

                row.addView(label, new LinearLayout.LayoutParams(
                    0, LinearLayout.LayoutParams.WRAP_CONTENT, 1
                ));

                TextView check = new TextView(getActivity());
                check.setText(code.equals(current) ? "✓" : "");
                check.setTextColor(GOLD);
                check.setTextSize(19);
                check.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
                row.addView(check);

                LinearLayout.LayoutParams rowParams =
                    new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        dp(58)
                    );
                rowParams.topMargin = dp(5);
                content.addView(row, rowParams);

                row.setOnClickListener(v -> {
                    selected[0] = code;
                    dialog.dismiss();
                });
            }

            dialog.setContentView(content);
            dialog.setOnDismissListener(v -> {
                JSObject result = new JSObject();
                result.put("language", selected[0]);
                call.resolve(result);
            });
            dialog.show();
        });
    }

    private int dp(float value) {
        return (int) (value * getContext().getResources()
            .getDisplayMetrics().density + 0.5f);
    }
}
