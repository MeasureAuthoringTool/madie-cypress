import { AdminUserProfilePage } from '../../../../Shared/AdminUserProfilePage'
import { CQLLibraryPage } from '../../../../Shared/CQLLibraryPage'
import { SupportedModels } from '../../../../Shared/CreateMeasurePage'
import { QiCore6Cql } from '../../../../Shared/FHIRMeasuresCQL'
import { OktaLogin } from '../../../../Shared/OktaLogin'
import { TestData } from '../../../../Shared/TestData'

const libraryDisabledTooltip =
    'To change the version number, select exactly one library that you own or have shared access to, is the latest version in its library set, does not have a draft version, and is not a component of a composite library.'

describe('Admin user profile Change Version Library action', { tags: ['@ui', '@admin'] }, () => {
    let libraryName = ''
    let owner = ''
    let sharedUser = ''
    let createdLibraryNumbers: number[] = []

    beforeEach(() => {
        libraryName = `AdminProfileChangeVersionLibrary${Date.now()}`
        owner = OktaLogin.getUser(false)
        sharedUser = OktaLogin.getUser(true)
        createdLibraryNumbers = []
    })

    const openLibraries = (shared = false): void => {
        OktaLogin.AdminLogin()
        AdminUserProfilePage.openUserProfile(shared ? sharedUser : owner)
        AdminUserProfilePage.openLibrariesTab(
            shared ? AdminUserProfilePage.sharedLibrariesTab : AdminUserProfilePage.ownedLibrariesTab
        )
        AdminUserProfilePage.submitLibrarySearch(libraryName)
    }

    const assertLibraryDisabled = (): void => {
        AdminUserProfilePage.assertDisabledAction(
            AdminUserProfilePage.changeVersionButton,
            AdminUserProfilePage.changeVersionTooltip,
            libraryDisabledTooltip
        )
    }

    const assertLibraryEnabled = (): void => {
        AdminUserProfilePage.assertEnabledAction(
            AdminUserProfilePage.changeVersionButton,
            AdminUserProfilePage.changeVersionTooltip,
            'Change Version #'
        )
    }

    const createFinalLibrary = (): void => {
        createdLibraryNumbers.push(0)
        CQLLibraryPage.createLibraryAPI(libraryName, SupportedModels.qiCore6, { cql: QiCore6Cql.CQL_For_Cohort_Six })
        TestData.versionCqlLibrary('1.0.000').its('status').should('eq', 200)
    }

    const createVersionAndDraftLibrary = (): void => {
        createFinalLibrary()
        createLibraryDraft(0, 1)
    }

    const createLibraryDraft = (sourceLibraryNumber: number, draftLibraryNumber: number): Cypress.Chainable<void> => {
        return TestData.draftCqlLibrary(
            (libraryId) => ({
                id: libraryId,
                cqlLibraryName: libraryName,
                model: SupportedModels.qiCore6
            }),
            {},
            sourceLibraryNumber
        )
            .then((response) => {
                expect(response.status).to.eq(201)
                createdLibraryNumbers.push(draftLibraryNumber)
                return TestData.writeCqlLibraryId(response.body.id, draftLibraryNumber)
            })
            .then(() => undefined)
    }

    const createLibraryVersionHistory = (versionCount: number): Cypress.Chainable<void> => {
        createFinalLibrary()

        const createNextVersion = (versionNumber: number): Cypress.Chainable<void> => {
            if (versionNumber === versionCount) {
                return cy.then(() => undefined)
            }

            return createLibraryDraft(versionNumber - 1, versionNumber)
                .then(() => TestData.versionCqlLibrary(`${versionNumber + 1}.0.000`, versionNumber))
                .then((response) => {
                    expect(response.status).to.eq(200)
                    return createNextVersion(versionNumber + 1)
                })
        }

        return cy.then(() => createNextVersion(1))
    }

    afterEach(() => {
        const libraryNumbers = [...new Set(createdLibraryNumbers)].reverse()
        const deleteNextLibrary = (index = 0): Cypress.Chainable<void> => {
            if (index === libraryNumbers.length) {
                return cy.then(() => undefined)
            }

            return TestData.readCqlLibraryId(libraryNumbers[index])
                .then((libraryId) =>
                    TestData.requestAdminCqlLibraryDeleteById(libraryId, owner, { failOnStatusCode: false })
                )
                .then(() => deleteNextLibrary(index + 1))
        }

        return cy
            .then(() => {
                OktaLogin.setupAdminSession()
            })
            .then(() => {
                return deleteNextLibrary()
            })
    })

    describe('disabled Change Version availability', () => {
        it('disables Change Version for a draft Library', () => {
            createdLibraryNumbers.push(0)
            CQLLibraryPage.createLibraryAPI(libraryName, SupportedModels.qiCore6, {
                cql: QiCore6Cql.CQL_For_Cohort_Six
            })
            openLibraries()
            AdminUserProfilePage.selectLibraryByName(libraryName)
            assertLibraryDisabled()
        })

        it('disables Change Version with no Library selected', () => {
            createFinalLibrary()
            openLibraries()
            assertLibraryDisabled()
        })

        it('disables Change Version for the latest Library version when its set has a draft', () => {
            createVersionAndDraftLibrary()
            openLibraries()
            AdminUserProfilePage.expandLibrarySet(libraryName)
            TestData.readCqlLibraryId().then((versionedLibraryId) => {
                AdminUserProfilePage.selectLibraryById(versionedLibraryId)
            })
            assertLibraryDisabled()
        })

        it('disables Change Version for a historical Library version', () => {
            createLibraryVersionHistory(2)
            openLibraries()
            AdminUserProfilePage.expandLibrarySet(libraryName)
            TestData.readCqlLibraryId().then((historicalLibraryId) => {
                AdminUserProfilePage.selectLibraryById(historicalLibraryId)
            })
            assertLibraryDisabled()
        })

        it('disables Change Version when multiple Library versions are selected', () => {
            createVersionAndDraftLibrary()
            openLibraries()
            AdminUserProfilePage.selectLibraryByName(libraryName)
            AdminUserProfilePage.expandLibrarySet(libraryName)
            TestData.readCqlLibraryId().then((versionedLibraryId) => {
                AdminUserProfilePage.selectLibraryById(versionedLibraryId)
            })
            assertLibraryDisabled()
        })
    })

    const openEligibleLibraryDialog = (): void => {
        createFinalLibrary()
        openLibraries()
        AdminUserProfilePage.selectLibraryByName(libraryName)
        assertLibraryEnabled()
        AdminUserProfilePage.openChangeVersionDialog()
    }

    const openEligibleLibraryVersionHistoryDialog = (): void => {
        createLibraryVersionHistory(2)
        openLibraries()
        AdminUserProfilePage.selectLibraryByName(libraryName)
        assertLibraryEnabled()
        AdminUserProfilePage.openChangeVersionDialog()
    }

    describe('Change Version dialog', () => {
        it('displays the Change Version Library dialog details', () => {
            openEligibleLibraryDialog()
            AdminUserProfilePage.assertChangeVersionLibraryDetails(libraryName, '1.0.000')
        })

        it('opens and closes the Library Versions panel', () => {
            openEligibleLibraryDialog()
            AdminUserProfilePage.openLibraryVersions(1)
            AdminUserProfilePage.closeLibraryVersions()
        })

        it('closes the Change Version Library dialog when Cancel is clicked', () => {
            openEligibleLibraryDialog()
            AdminUserProfilePage.cancelChangeVersion()
            AdminUserProfilePage.openChangeVersionDialog()
            AdminUserProfilePage.assertChangeVersionCurrentVersion('1.0.000')
        })

    })

    describe('Change Version validation', () => {
        it('validates both version fields and enables Save with a valid version pair', () => {
            openEligibleLibraryVersionHistoryDialog()
            AdminUserProfilePage.enterNewVersionNumberAndBlur('1.0.00')
            AdminUserProfilePage.assertNewVersionValidationError('New Draft Version # must be in the format #.#.###')
            AdminUserProfilePage.enterNewVersionNumberAndBlur('2.0.000')
            AdminUserProfilePage.assertNewVersionValidationError('New Draft Version # must be lower than existing version number')
            AdminUserProfilePage.enterNewVersionNumberAndBlur('1.0.000')
            AdminUserProfilePage.assertNewVersionValidationError(
                'New Draft Version # must not be a version that has been used previously for this library'
            )
            AdminUserProfilePage.enterNewVersionNumberAndBlur('1.5.000')
            AdminUserProfilePage.enterIntendedFinalVersionNumberAndBlur('1.0.00')
            AdminUserProfilePage.assertIntendedFinalVersionValidationError(
                'Intended Final Version # must be in the format #.#.###'
            )
            AdminUserProfilePage.enterIntendedFinalVersionNumberAndBlur('1.0.000')
            AdminUserProfilePage.assertIntendedFinalVersionValidationError(
                'Intended Final Version # must not be a version that has been used previously for this library'
            )
            AdminUserProfilePage.enterIntendedFinalVersionNumberAndBlur('1.5.000')
            AdminUserProfilePage.assertIntendedFinalVersionValidationError(
                'New Draft Version # must be lower than the Intended Final Version #'
            )
            AdminUserProfilePage.enterIntendedFinalVersionNumberAndBlur('2.5.000')
            AdminUserProfilePage.assertChangeVersionSummary('library', '1.5.000', '2.5.000')
            AdminUserProfilePage.assertChangeVersionSaveEnabled()
        })
    })

    describe('Change Version save', () => {
        it('reverts an Owned Library version, refreshes the list, and persists a draft', () => {
            openEligibleLibraryVersionHistoryDialog()
            AdminUserProfilePage.enterNewVersionNumberAndBlur('1.5.000')
            AdminUserProfilePage.enterIntendedFinalVersionNumberAndBlur('2.5.000')
            AdminUserProfilePage.assertChangeVersionSaveEnabled()
            cy.intercept('PUT', '**/correct-version*').as('correctLibraryVersion')

            AdminUserProfilePage.submitChangeVersion()

            cy.wait('@correctLibraryVersion').then((interception) => {
                expect(interception.response?.statusCode).to.eq(200)
                expect(interception.request.query).to.include({
                    inCorrectVersion: '2.0.000',
                    draftVersion: '1.5.000'
                })
            })
            cy.get(AdminUserProfilePage.changeVersionSuccessToast)
                .should('be.visible')
                .and('contain.text', 'Version # changed successfully')
            AdminUserProfilePage.assertChangeVersionDialogClosed()
            cy.get(AdminUserProfilePage.ownedLibrariesTab).should('have.attr', 'aria-selected', 'true')
            cy.contains(`${AdminUserProfilePage.librariesTable} tbody tr`, libraryName)
                .should('contain.text', '1.5.000')
                .and('contain.text', 'Draft')
        })
    })

    describe('Library Version history', () => {
        it('lists multiple Library versions in descending version order', () => {
            createLibraryVersionHistory(2)
            openLibraries()
            AdminUserProfilePage.selectLibraryByName(libraryName)
            assertLibraryEnabled()
            AdminUserProfilePage.openChangeVersionDialog()
            AdminUserProfilePage.openLibraryVersions(2)
            AdminUserProfilePage.assertLibraryVersionsInOrder(['2.0.000 (Current)', '1.0.000'])
        })
    })

    describe('Library Version history scrolling', () => {
        it('shows six Library versions in a scrollable panel', () => {
            createLibraryVersionHistory(6)
            openLibraries()
            AdminUserProfilePage.selectLibraryByName(libraryName)
            assertLibraryEnabled()
            AdminUserProfilePage.openChangeVersionDialog()
            AdminUserProfilePage.openLibraryVersions(6)
            AdminUserProfilePage.assertLibraryVersionsScrollable('1.0.000')
        })
    })

    describe('enabled Change Version availability', () => {
        it('enables Change Version for a latest Owned Library', () => {
            createFinalLibrary()
            openLibraries()
            AdminUserProfilePage.selectLibraryByName(libraryName)
            assertLibraryEnabled()
        })

        it('enables Change Version for a latest Shared Library', () => {
            createFinalLibrary()
            TestData.readCqlLibraryId().then((libraryId) => {
                TestData.requestSharePermissions('library', 'GRANT', libraryId, sharedUser)
                    .its('status')
                    .should('eq', 200)
            })
            openLibraries(true)
            AdminUserProfilePage.selectLibraryByName(libraryName)
            assertLibraryEnabled()
        })
    })
})
