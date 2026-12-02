<script>
    import { onMount } from "svelte";
    import { goto } from "$app/navigation";
    import { page } from "$app/stores";
    import { token } from "$lib/stores/auth.js";

    onMount(() => {
        const subId = $page.params.id;
        if (!$token) {
            goto("/?login=true", { replaceState: true });
            return;
        }
        goto(`/dashboard?tab=questionnaire&subscription_id=${encodeURIComponent(subId)}`, {
            replaceState: true,
        });
    });
</script>

<div class="min-h-screen flex items-center justify-center bg-bg-primary text-text-secondary">
    <div class="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
</div>
