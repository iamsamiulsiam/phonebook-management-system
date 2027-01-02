package app.web.phonebook_by_samiul.twa;

import android.Manifest;
import android.app.AlertDialog;
import android.app.role.RoleManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.telecom.PhoneAccount;
import android.telecom.PhoneAccountHandle;
import android.telecom.TelecomManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.List;

@CapacitorPlugin(name = "CallPlugin", permissions = {
        @Permission(strings = { Manifest.permission.CALL_PHONE }, alias = "call"),
        @Permission(strings = { Manifest.permission.READ_PHONE_STATE }, alias = "phoneState")
})
public class CallPlugin extends Plugin {

    @PluginMethod
    public void call(PluginCall call) {
        if (getPermissionState("call") != PermissionState.GRANTED) {
            requestPermissionForAlias("call", call, "callPermsCallback");
        } else if (getPermissionState("phoneState") != PermissionState.GRANTED) {
            requestPermissionForAlias("phoneState", call, "phoneStateCallback");
        } else {
            doCall(call);
        }
    }

    @PermissionCallback
    public void callPermsCallback(PluginCall call) {
        if (getPermissionState("call") == PermissionState.GRANTED) {
            if (getPermissionState("phoneState") != PermissionState.GRANTED) {
                requestPermissionForAlias("phoneState", call, "phoneStateCallback");
            } else {
                doCall(call);
            }
        } else {
            call.reject("Call permission denied");
        }
    }

    @PermissionCallback
    public void phoneStateCallback(PluginCall call) {
        doCall(call);
    }

    private void doCall(PluginCall call) {
        final String number = call.getString("number", "");
        if (number == null || number.isEmpty()) {
            call.reject("No number");
            return;
        }
        List<PhoneAccountHandle> accounts = null;
        TelecomManager tm = (TelecomManager) getContext().getSystemService(Context.TELECOM_SERVICE);
        if (tm != null && getPermissionState("phoneState") == PermissionState.GRANTED) {
            try {
                accounts = tm.getCallCapablePhoneAccounts();
            } catch (SecurityException e) {
                accounts = null;
            }
        }
        if (accounts == null || accounts.size() < 2) {
            startCall(number, null);
            call.resolve(new JSObject());
            return;
        }
        final List<PhoneAccountHandle> sims = accounts;
        final TelecomManager telecom = tm;
        String[] labels = new String[sims.size()];
        for (int i = 0; i < sims.size(); i++) {
            String label = null;
            try {
                PhoneAccount account = telecom.getPhoneAccount(sims.get(i));
                if (account != null && account.getLabel() != null) {
                    label = account.getLabel().toString();
                }
            } catch (SecurityException ignored) {
            }
            labels[i] = (label == null || label.isEmpty()) ? ("SIM " + (i + 1)) : label;
        }
        getActivity().runOnUiThread(() -> {
            new AlertDialog.Builder(getActivity())
                    .setTitle("Call with")
                    .setItems(labels, (dialog, which) -> {
                        startCall(number, sims.get(which));
                        call.resolve(new JSObject());
                    })
                    .setOnCancelListener(dialog -> call.reject("Cancelled"))
                    .show();
        });
    }

    private void startCall(String number, PhoneAccountHandle handle) {
        Intent intent = new Intent(Intent.ACTION_CALL, Uri.parse("tel:" + number));
        if (handle != null) {
            intent.putExtra(TelecomManager.EXTRA_PHONE_ACCOUNT_HANDLE, handle);
        }
        getActivity().startActivity(intent);
    }

    @PluginMethod
    public void isDefaultDialer(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("isDefault", isDefault());
        call.resolve(ret);
    }

    private boolean isDefault() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            RoleManager rm = (RoleManager) getContext().getSystemService(Context.ROLE_SERVICE);
            return rm != null && rm.isRoleHeld(RoleManager.ROLE_DIALER);
        }
        TelecomManager tm = (TelecomManager) getContext().getSystemService(Context.TELECOM_SERVICE);
        return tm != null && getContext().getPackageName().equals(tm.getDefaultDialerPackage());
    }

    @PluginMethod
    public void requestDefaultDialer(PluginCall call) {
        if (isDefault()) {
            JSObject ret = new JSObject();
            ret.put("isDefault", true);
            call.resolve(ret);
            return;
        }
        Intent intent;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            RoleManager rm = (RoleManager) getContext().getSystemService(Context.ROLE_SERVICE);
            if (rm == null || !rm.isRoleAvailable(RoleManager.ROLE_DIALER)) {
                openDefaultAppsSettings(call);
                return;
            }
            intent = rm.createRequestRoleIntent(RoleManager.ROLE_DIALER);
        } else {
            intent = new Intent(TelecomManager.ACTION_CHANGE_DEFAULT_DIALER);
            intent.putExtra(TelecomManager.EXTRA_CHANGE_DEFAULT_DIALER_PACKAGE_NAME,
                    getContext().getPackageName());
        }
        try {
            final Intent roleIntent = intent;
            getActivity().runOnUiThread(() -> {
                try { startActivityForResult(call, roleIntent, "defaultDialerResult"); }
                catch (Exception e) { openDefaultAppsSettings(call); }
            });
        } catch (Exception e) {
            openDefaultAppsSettings(call);
        }
    }

    @ActivityCallback
    public void defaultDialerResult(PluginCall call, androidx.activity.result.ActivityResult result) {
        if (call == null) return;
        JSObject ret = new JSObject();
        ret.put("isDefault", isDefault());
        ret.put("requested", true);
        call.resolve(ret);
    }

    private void openDefaultAppsSettings(PluginCall call) {
        try {
            Intent settings = new Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS);
            getActivity().startActivity(settings);
            JSObject ret = new JSObject();
            ret.put("isDefault", false);
            ret.put("requested", true);
            ret.put("settings", true);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not open default-app settings");
        }
    }
}
