package app.web.phonebook_by_samiul.twa;

import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "CallPlugin", permissions = { @Permission(strings = { Manifest.permission.CALL_PHONE }, alias = "call") })
public class CallPlugin extends Plugin {
    @PluginMethod
    public void call(PluginCall call) {
        if (getPermissionState("call") != PermissionState.GRANTED) {
            requestPermissionForAlias("call", call, "callPermsCallback");
        } else {
            doCall(call);
        }
    }

    @PermissionCallback
    private void callPermsCallback(PluginCall call) {
        if (getPermissionState("call") == PermissionState.GRANTED) {
            doCall(call);
        } else {
            call.reject("Call permission denied");
        }
    }

    private void doCall(PluginCall call) {
        String number = call.getString("number", "");
        Intent intent = new Intent(Intent.ACTION_CALL, Uri.parse("tel:" + number));
        getActivity().startActivity(intent);
        call.resolve(new JSObject());
    }
}
