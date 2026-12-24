// MAT-10479: Enable after the comment service exposes the read-status API contract.
// This is intentionally service coverage: the ticket has no UI behavior in scope.
describe.skip('Comment read-status persistence', { tags: '@service' }, () => {
    it('stores per-user read state only for authorized measure and library discussion participants', () => {
        // Blocked: the supplied story defines the model but not a request route, payload, or response contract.
        // Add API setup and assertions here once the service contract is available.
    })
})
